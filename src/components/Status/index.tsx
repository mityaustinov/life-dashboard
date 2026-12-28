import type { ReactNode } from "react";

type StatusProps = {
  children?: ReactNode;
};

export default function Status({ children }: StatusProps) {
  return (
    <div>
      <p className="status" role="status">
        {children && <span>{children}</span>}
      </p>
    </div>
  );
}
