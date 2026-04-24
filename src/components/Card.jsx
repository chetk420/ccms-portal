import { cn } from "../utils/helpers";

export default function Card({ className, children }) {
  return <div className={cn("glass-panel motion-card relative overflow-hidden rounded-[2rem] p-5", className)}>{children}</div>;
}
