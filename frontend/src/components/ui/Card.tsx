interface CardProps {
  children: React.ReactNode;
  className?: string;
  as?: React.ElementType;
  onClick?: () => void;
}

export default function Card({
  children,
  className = "",
  as: Tag = "div",
  onClick,
}: CardProps) {
  const interactive = Boolean(onClick);
  return (
    <Tag
      onClick={onClick}
      className={[
        "card",
        "overflow-hidden",
        interactive ? "cursor-pointer transition-[border-color,transform] duration-200 ease-out hover:border-[var(--line-strong)] hover:-translate-y-0.5" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </Tag>
  );
}
