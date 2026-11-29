
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

const customAlert = {
  background: "#ffffff",
  color: "#172554",
  confirmButtonColor: "#0d9488",
  cancelButtonColor: "#64748b",
  buttonsStyling: true,
  customClass: {
    popup: "unitypay-popup",
    title: "unitypay-title",
    confirmButton: "unitypay-confirm",
    cancelButton: "unitypay-cancel",
  },
};

export const showSuccess = (title, text = "") => {
  return Swal.fire({
    ...customAlert,
    icon: "success",
    title,
    text,
    confirmButtonText: "OK",
  });
};

export const showError = (title, text = "") => {
  return Swal.fire({
    ...customAlert,
    icon: "error",
    title,
    text,
    confirmButtonText: "Try Again",
  });
};

export const showWarning = (title, text = "") => {
  return Swal.fire({
    ...customAlert,
    icon: "warning",
    title,
    text,
    confirmButtonText: "OK",
  });
};

export const showInfo = (title, text = "") => {
  return Swal.fire({
    ...customAlert,
    icon: "info",
    title,
    text,
    confirmButtonText: "OK",
  });
};

export const showConfirm = (title, text = "") => {
  return Swal.fire({
    ...customAlert,
    icon: "question",
    title,
    text,
    showCancelButton: true,
    confirmButtonText: "Yes, Confirm",
    cancelButtonText: "Cancel",
    reverseButtons: true,
  });
};
