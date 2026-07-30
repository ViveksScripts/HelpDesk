function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 text-center">
      {Icon && (
        <span className="mx-auto w-12 h-12 rounded-xl bg-blue-50 text-blue-600 grid place-items-center">
          <Icon className="w-6 h-6" />
        </span>
      )}
      <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-2 text-slate-600 break-words">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  )
}

export default EmptyState
