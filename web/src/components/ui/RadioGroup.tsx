import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { Fragment, type ReactNode } from "react";
import { cn } from "../../lib/cn";

export interface RadioOption<Value extends string> {
  value: Value;
  label: ReactNode;
  className?: string;
}

export interface RadioGroupProps<Value extends string> {
  label: string;
  options: readonly RadioOption<Value>[];
  value: Value | null;
  onValueChange: (value: Value) => void;
  className?: string;
  optionClassName?: string;
  prefix?: ReactNode;
  separator?: ReactNode;
}

export function RadioGroup<Value extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
  optionClassName,
  prefix,
  separator,
}: RadioGroupProps<Value>) {
  return (
    <BaseRadioGroup<Value>
      aria-label={label}
      value={value ?? ("" as Value)}
      onValueChange={onValueChange}
      className={className}
    >
      {prefix}
      {options.map((option, index) => (
        <Fragment key={option.value}>
          {index > 0 && separator}
          <Radio.Root value={option.value} className={cn(optionClassName, option.className)}>
            {option.label}
          </Radio.Root>
        </Fragment>
      ))}
    </BaseRadioGroup>
  );
}
