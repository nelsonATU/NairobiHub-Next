"use client";

import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";

export function RadioGroup({ className = "", ...props }) {
  return <RadioGroupPrimitive.Root className={`ui-radio-group ${className}`} {...props} />;
}

export function RadioGroupItem({ className = "", ...props }) {
  return (
    <RadioGroupPrimitive.Item className={`ui-radio-item ${className}`} {...props}>
      <RadioGroupPrimitive.Indicator className="ui-radio-indicator" />
    </RadioGroupPrimitive.Item>
  );
}
