import Modal from "./Modal";

const ConfirmDialog = ({ title, description, onConfirm, onClose, confirmText = "Confirm" }) => (
  <Modal title={title} onClose={onClose}>
    <p className="text-sm leading-7 text-slate-300">{description}</p>
    <div className="mt-6 flex gap-3">
      <button type="button" className="btn-primary" onClick={onConfirm}>
        {confirmText}
      </button>
      <button type="button" className="btn-secondary" onClick={onClose}>
        Cancel
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;
