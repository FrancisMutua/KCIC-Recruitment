using System.Text.Json;
using System.Text.Json.Serialization;

namespace Recruitment.Server.Utilities
{
    /// <summary>
    /// Request-body converters for the portal's forms. A yes/no answer may arrive as true/false, "Yes"/"No",
    /// "true"/"false" or "" (not answered = no), and a date may arrive as "" (no date).
    /// </summary>
    public sealed class LenientBoolConverter : JsonConverter<bool>
    {
        public override bool Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options) =>
            reader.TokenType switch
            {
                JsonTokenType.True => true,
                JsonTokenType.False or JsonTokenType.Null => false,
                JsonTokenType.Number => reader.TryGetInt64(out var number) && number != 0,
                JsonTokenType.String => (reader.GetString() ?? string.Empty).Trim().ToLowerInvariant() switch
                {
                    "true" or "yes" or "1" => true,
                    "false" or "no" or "0" or "" => false,
                    var text => throw new JsonException($"'{text}' is not a yes/no answer.")
                },
                _ => throw new JsonException($"Cannot read {reader.TokenType} as a yes/no answer.")
            };

        public override void Write(Utf8JsonWriter writer, bool value, JsonSerializerOptions options) => writer.WriteBooleanValue(value);
    }

    public sealed class LenientNullableDateTimeConverter : JsonConverter<DateTime?>
    {
        public override bool HandleNull => true;

        public override DateTime? Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
        {
            if (reader.TokenType == JsonTokenType.Null) return null;
            if (reader.TokenType != JsonTokenType.String) throw new JsonException($"Cannot read {reader.TokenType} as a date.");
            var text = reader.GetString();
            if (string.IsNullOrWhiteSpace(text)) return null;
            if (reader.TryGetDateTime(out var date)) return date;
            throw new JsonException($"'{text}' is not a date.");
        }

        public override void Write(Utf8JsonWriter writer, DateTime? value, JsonSerializerOptions options)
        {
            if (value.HasValue) writer.WriteStringValue(value.Value);
            else writer.WriteNullValue();
        }
    }
}
