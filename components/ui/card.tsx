import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "surface";
}

export const Card = ({
  children,
  variant = "default",
  className = "",
  ...props
}: CardProps) => {
  const backgrounds = {
    default: "bg-surface",
    surface: "bg-surface-secondary"
  };

  return (
    <div
      className={`${backgrounds[variant]} border border-border rounded-xl p-6 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
