export default function SectionTitle({ title, subtitle, right }) {
  return (
    <div className="d-flex align-items-end justify-content-between gap-3 mb-3">
      <div>
        <h2 className="h4 mb-1">{title}</h2>
        {subtitle ? <div className="text-body-secondary small">{subtitle}</div> : null}
      </div>
      {right ? <div>{right}</div> : null}
    </div>
  )
}