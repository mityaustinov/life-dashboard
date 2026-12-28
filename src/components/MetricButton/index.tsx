type MetricButtonProps = {
  label: string;
  count: number | null;
  onClick: () => void;
};

export default function MetricButton({ label, count, onClick }: MetricButtonProps) {
  return (
    <button type="button" onClick={onClick}>
      {label}
      <span>{count === null ? "\u00a0" : `${count} today`}</span>
    </button>
  );
}
