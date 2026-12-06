using System.Text.Json.Serialization;

namespace Recruitment.Server.DTOs
{
    public class SubmitApplicationDto
    {
        public string JobId { get; set; } = string.Empty;
        public string RequisitionNo { get; set; } = string.Empty;
    }

    /// <summary>Row from GetAdvertisedJobs (HRM-Employee Requisitions, Approved + Advertised).</summary>
    public class JobDto
    {
        [JsonPropertyName("documentNo")]
        public string DocumentNo { get; set; } = string.Empty;

        [JsonPropertyName("documentDate")]
        public string DocumentDate { get; set; } = string.Empty;

        [JsonPropertyName("jobId")]
        public string JobId { get; set; } = string.Empty;

        [JsonPropertyName("jobTitle")]
        public string JobTitle { get; set; } = string.Empty;

        [JsonPropertyName("vacancy")]
        public decimal Vacancy { get; set; }

        [JsonPropertyName("startDate")]
        public string StartDate { get; set; } = string.Empty;

        [JsonPropertyName("endDate")]
        public string EndDate { get; set; } = string.Empty;

        [JsonPropertyName("status")]
        public string Status { get; set; } = string.Empty;

        [JsonPropertyName("purpose")]
        public string Purpose { get; set; } = string.Empty;

        // ── From GetJobAdvertDetails (blank when Business Central does not have it yet) ──
        [JsonPropertyName("jobRefNo")] public string JobRefNo { get; set; } = string.Empty;
        [JsonPropertyName("jobGrade")] public string JobGrade { get; set; } = string.Empty;
        [JsonPropertyName("contractType")] public string ContractType { get; set; } = string.Empty;
        [JsonPropertyName("durationOfService")] public string DurationOfService { get; set; } = string.Empty;
        [JsonPropertyName("educationLevel")] public string EducationLevel { get; set; } = string.Empty;
        /// <summary>Internal, External or Both ("Requisition Type").</summary>
        [JsonPropertyName("openTo")] public string OpenTo { get; set; } = string.Empty;
        [JsonPropertyName("reportsTo")] public string ReportsTo { get; set; } = string.Empty;
        [JsonPropertyName("additionalInformation")] public string AdditionalInformation { get; set; } = string.Empty;
        /// <summary>Department and other dimensions, labelled with the dimension name.</summary>
        [JsonPropertyName("dimensions")] public List<LabelValueDto> Dimensions { get; set; } = [];

        /// <summary>Documents applicants must attach (portal configuration).</summary>
        [JsonPropertyName("requiredDocuments")]
        public List<JobRequirementDto> RequiredDocuments { get; set; } = [];
    }

    public class LabelValueDto
    {
        [JsonPropertyName("label")] public string Label { get; set; } = string.Empty;
        [JsonPropertyName("value")] public string Value { get; set; } = string.Empty;
    }

    public class JobDetailsDto
    {
        [JsonPropertyName("requirements")]
        public List<JobRequirementDto> Requirements { get; set; } = [];

        [JsonPropertyName("responsibilities")]
        public List<JobResponsibilityDto> Responsibilities { get; set; } = [];

        [JsonPropertyName("competencies")]
        public List<JobRequirementDto> Competencies { get; set; } = [];

        [JsonPropertyName("jobInfo")]
        public JobDto JobInfo { get; set; } = new();
    }

    public class JobRequirementDto
    {
        [JsonPropertyName("code")]
        public string Code { get; set; } = string.Empty;

        [JsonPropertyName("description")]
        public string Description { get; set; } = string.Empty;
    }

    public class JobResponsibilityDto
    {
        [JsonPropertyName("code")]
        public string Code { get; set; } = string.Empty;

        [JsonPropertyName("description")]
        public string Description { get; set; } = string.Empty;
    }
}
