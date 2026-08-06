/**
 * validation.js
 * Reglas de validación reutilizables para formularios de la aplicación.
 * Cada validador retorna { valid: boolean, message: string }.
 */

const ValidationService = {
  required(value, fieldLabel) {
    const isEmpty = value === undefined || value === null || String(value).trim() === '';
    return {
      valid: !isEmpty,
      message: isEmpty ? `${fieldLabel} es un campo obligatorio.` : ''
    };
  },

  isPositiveNumber(value, fieldLabel) {
    const number = Number(value);
    if (value === '' || value === null || value === undefined || Number.isNaN(number)) {
      return { valid: false, message: `${fieldLabel} debe ser un número válido.` };
    }
    if (number <= 0) {
      return { valid: false, message: `${fieldLabel} debe ser mayor que cero.` };
    }
    return { valid: true, message: '' };
  },

  isNonNegativeInteger(value, fieldLabel) {
    const raw = String(value).trim();
    if (raw === '' || value === null || value === undefined) {
      return { valid: false, message: `${fieldLabel} es obligatorio.` };
    }
    if (!/^\d+$/.test(raw)) {
      return { valid: false, message: `${fieldLabel} no puede contener letras ni números negativos.` };
    }
    const number = Number(raw);
    if (number < 0) {
      return { valid: false, message: `${fieldLabel} no puede ser negativo.` };
    }
    return { valid: true, message: '' };
  },

  isPositiveInteger(value, fieldLabel) {
    const nonNegative = this.isNonNegativeInteger(value, fieldLabel);
    if (!nonNegative.valid) return nonNegative;
    if (Number(value) <= 0) {
      return { valid: false, message: `${fieldLabel} debe ser mayor que cero.` };
    }
    return { valid: true, message: '' };
  },

  maxLength(value, max, fieldLabel) {
    const length = String(value || '').length;
    return {
      valid: length <= max,
      message: length > max ? `${fieldLabel} no puede superar ${max} caracteres.` : ''
    };
  },

  /**
   * Ejecuta una lista de validadores en orden y retorna el primer error
   * encontrado, o null si todos pasan.
   */
  runAll(validations) {
    for (const result of validations) {
      if (!result.valid) return result.message;
    }
    return null;
  },

  /**
   * Valida el formulario completo de producto (crear/editar).
   * Retorna un array de mensajes de error (vacío si es válido).
   */
  validateProductForm(data) {
    const errors = [];

    const brand = this.required(data.brand, 'La marca');
    if (!brand.valid) errors.push(brand.message);

    const model = this.required(data.model, 'El modelo');
    if (!model.valid) errors.push(model.message);

    const category = this.required(data.category, 'La categoría');
    if (!category.valid) errors.push(category.message);

    const color = this.required(data.color, 'El color');
    if (!color.valid) errors.push(color.message);

    const size = this.isPositiveInteger(data.size, 'La talla');
    if (!size.valid) errors.push(size.message);

    const price = this.isPositiveNumber(data.price, 'El precio');
    if (!price.valid) errors.push(price.message);

    const quantity = this.isNonNegativeInteger(data.quantity, 'La cantidad disponible');
    if (!quantity.valid) errors.push(quantity.message);

    const description = this.required(data.description, 'La descripción');
    if (!description.valid) errors.push(description.message);

    return errors;
  },

  /**
   * Valida el formulario de registro de venta.
   */
  validateSaleForm(data, availableStock) {
    const errors = [];

    const customer = this.required(data.customer, 'El nombre del cliente');
    if (!customer.valid) errors.push(customer.message);

    const productId = this.required(data.productId, 'El producto');
    if (!productId.valid) errors.push(productId.message);

    const quantity = this.isPositiveInteger(data.quantity, 'La cantidad');
    if (!quantity.valid) {
      errors.push(quantity.message);
    } else if (availableStock !== undefined && Number(data.quantity) > availableStock) {
      errors.push(`Stock insuficiente. Solo hay ${availableStock} unidad(es) disponible(s).`);
    }

    return errors;
  },

  validateLoginForm(username, password) {
    const errors = [];
    const userCheck = this.required(username, 'El usuario');
    if (!userCheck.valid) errors.push(userCheck.message);

    const passCheck = this.required(password, 'La contraseña');
    if (!passCheck.valid) errors.push(passCheck.message);

    return errors;
  }
};
