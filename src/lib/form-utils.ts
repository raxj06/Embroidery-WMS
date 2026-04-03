export function getFormData(form: HTMLFormElement) {
  const formData = new FormData(form);
  const data: { [key: string]: any } = {};
  formData.forEach((value, key) => {
    data[key] = value;
  });
  return data;
}

export function resetForm(form: HTMLFormElement) {
  form.reset();
}
