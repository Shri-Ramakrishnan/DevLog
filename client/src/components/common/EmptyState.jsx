const EmptyState = ({ title, description, action }) => (
  <div className="panel px-6 py-10 text-center">
    <h3 className="font-heading text-3xl section-title">{title}</h3>
    <p className="mx-auto mt-3 max-w-xl text-sm leading-7 section-copy">{description}</p>
    {action ? <div className="mt-6">{action}</div> : null}
  </div>
);

export default EmptyState;
