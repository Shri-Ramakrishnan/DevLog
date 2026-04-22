const Modal = ({ title, onClose, children }) => (
  <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center px-4 backdrop-blur-sm">
    <div className="panel w-full max-w-lg p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-2xl section-title">{title}</h3>
        <button type="button" className="btn-ghost" onClick={onClose}>
          Close
        </button>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  </div>
);

export default Modal;
