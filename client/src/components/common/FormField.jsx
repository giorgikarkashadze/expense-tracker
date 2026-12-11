/** Label + input/select + error message. Pass `as="select"` for a dropdown. */
export default function FormField({ label, error, as = 'input', children, id, ...props }) {
  const Tag = as;
  const fieldId = id || props.name;
  return (
    <div className="field">
      {label && <label htmlFor={fieldId}>{label}</label>}
      <Tag id={fieldId} className={error ? 'invalid' : ''} {...props}>
        {children}
      </Tag>
      {error && <div className="field-error">{error}</div>}
    </div>
  );
}
