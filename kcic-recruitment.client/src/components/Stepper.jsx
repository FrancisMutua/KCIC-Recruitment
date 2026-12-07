import React from 'react';
import { IconCircleCheck, IconClock } from "@tabler/icons-react";

const Stepper = ({ steps, activeStep, onStepClick, stepBgColor = "bg-slate-50" }) => {
  const percent = steps.length > 1 ? Math.round((activeStep / (steps.length - 1)) * 100) : 100;
  return (
    <>
    {/* Phones and tablets: step name, progress bar and one tappable segment per step. */}
    <div className="lg:hidden">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-semibold text-slate-900">{steps[activeStep]}</p>
        <p className="shrink-0 text-sm text-slate-500">Step {activeStep + 1} of {steps.length}</p>
      </div>
      <div className="mt-3 flex gap-1" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Application progress">
        {steps.map((step, index) => (
          <button key={step} type="button" title={step} aria-label={step}
            onClick={() => onStepClick && onStepClick(index)}
            className={`h-2 flex-1 rounded-full transition-colors ${index < activeStep ? "bg-brand-green-600" : index === activeStep ? "bg-brand-green-400" : "bg-slate-200"}`} />
        ))}
      </div>
    </div>
    <div className="relative mx-auto hidden w-full max-w-6xl items-start justify-between lg:flex">
      <div 
        className="absolute left-0 top-[1.125rem] w-full h-1 rounded-full bg-slate-200" 
        style={{ left: '5%', width: '90%' }}
      ></div>
      
      <div 
        className="absolute left-0 top-[1.125rem] h-1 rounded-full bg-brand-green transition-all duration-500"
        style={{ 
          left: '5%',
          width: `${activeStep === 0 ? 0 : (activeStep / (steps.length - 1)) * 90}%` 
        }}
      ></div>

      {steps.map((step, index) => {
        const isCompleted = index < activeStep;
        const isActive = index === activeStep;

        return (
          <div 
            key={index} 
            className={`flex flex-col items-center ${stepBgColor} z-10 cursor-pointer group`}
            onClick={() => onStepClick && onStepClick(index)}
          >
            <div 
              className={`w-9 h-9 rounded-full flex items-center justify-center border-2 ring-4 ring-white shadow-sm transition-all duration-300 ${
                isCompleted ? "bg-brand-green-600 border-brand-green-600 text-white" :
                isActive ? "bg-brand-green-400 border-brand-green-400 text-brand-green-800 scale-110" :
                "bg-slate-100 border-slate-300 text-slate-400"
              } group-hover:scale-110`}
            >
              {isCompleted ? (
                <IconCircleCheck size={20} stroke={2} />
              ) : isActive ? (
                <IconClock size={20} stroke={2} />
              ) : (
                <span className="w-2 h-2 rounded-full bg-slate-400"></span>
              )}
            </div>
            <span className={`mt-2.5 hidden sm:block text-xs font-medium text-center max-w-[5.5rem] leading-tight ${
              isActive ? "text-slate-900 font-semibold" : 
              isCompleted ? "text-slate-600" :
              "text-slate-400"
            }`}>
              {step}
            </span>
          </div>
        );
      })}
    </div>
    </>
  );
};

export default Stepper;
