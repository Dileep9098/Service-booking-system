export const showSuccessMsg = (message) => {
  window.dispatchEvent(new CustomEvent('app-toast', {
    detail: { type: 'success', message }
  }))
}

export const showErrorMsg = (message) => {
  window.dispatchEvent(new CustomEvent('app-toast', {
    detail: { type: 'error', message }
  }))
}
