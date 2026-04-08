export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-4">
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3">
        <div>
          <h1 className="h4 mb-1 text-dark">{title}</h1>
          {subtitle ? <div className="text-muted-2">{subtitle}</div> : null}
        </div>
        {actions ? <div className="d-flex gap-2">{actions}</div> : null}
      </div>
      <hr className="mt-3 mb-0" />
    </div>
  )
}