import API from './api';

const medicineService = {
  async getMedicines() {
    try {
      const response = await API.get('/medicines');
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to fetch medicines' };
    }
  },

  async getMedicine(id) {
    try {
      const response = await API.get(`/medicines/${id}`);
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to fetch medicine' };
    }
  },

  async addMedicine(data) {
    try {
      const response = await API.post('/medicines', data);
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to add medicine' };
    }
  },

  async updateMedicine(id, data) {
    try {
      const response = await API.put(`/medicines/${id}`, data);
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to update medicine' };
    }
  },

  async deleteMedicine(id) {
    try {
      const response = await API.delete(`/medicines/${id}`);
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to delete medicine' };
    }
  },

  async uploadPrescription(formData) {
    try {
      // Axios will automatically set the correct Content-Type for FormData
      const response = await API.post('/prescriptions/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to upload prescription' };
    }
  },

  async scanPrescription(formData) {
    try {
      const response = await API.post('/prescriptions/scan', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to scan prescription' };
    }
  },

  async getPrescriptions() {
    try {
      const response = await API.get('/prescriptions');
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to fetch prescriptions' };
    }
  },
};

export default medicineService;
