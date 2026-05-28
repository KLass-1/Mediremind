import API from './api';

const scheduleService = {
  async getTodaySchedules() {
    try {
      const response = await API.get('/schedules/today');
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to fetch today schedules' };
    }
  },

  async getUpcomingSchedules() {
    try {
      const response = await API.get('/schedules/upcoming');
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to fetch upcoming schedules' };
    }
  },

  async getMissedSchedules() {
    try {
      const response = await API.get('/schedules/missed');
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to fetch missed schedules' };
    }
  },

  async updateStatus(id, status) {
    try {
      const response = await API.put(`/schedules/${id}/status`, { status });
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to update schedule status' };
    }
  },

  async getComplianceStats() {
    try {
      const response = await API.get('/schedules/stats');
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to fetch compliance stats' };
    }
  },

  async getCaretakerPatients() {
    try {
      const response = await API.get('/caretakers/patients');
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to fetch patients' };
    }
  },

  async assignPatient(email) {
    try {
      const response = await API.post('/caretakers/patients', { email });
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to assign patient' };
    }
  },

  async getPatientSchedules(patientId) {
    try {
      const response = await API.get(`/caretakers/patients/${patientId}/schedules`);
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to fetch patient schedules' };
    }
  },

  async getPatientMedicines(patientId) {
    try {
      const response = await API.get(`/caretakers/patients/${patientId}/medicines`);
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to fetch patient medicines' };
    }
  },

  async getPatientStats(patientId) {
    try {
      const response = await API.get(`/caretakers/patients/${patientId}/stats`);
      return { success: true, data: response.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to fetch patient stats' };
    }
  },
};

export default scheduleService;
