import { StyleSheet } from 'react-native';
export const styles = StyleSheet.create({ 
  
  adminHeader: {
    padding: 20,
    backgroundColor: '#6a11cb',
  },
  adminTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  adminSubtitle: {
    fontSize: 16,
    color: 'white',
    opacity: 0.8,
  },
  adminTabs: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  adminTab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
  },
  activeAdminTab: {
    borderBottomWidth: 3,
    borderBottomColor: '#6a11cb',
  },
  adminTabText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  activeAdminTabText: {
    color: '#6a11cb',
    fontWeight: 'bold',
  },
  adminContent: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },

  // Dashboard Stats
  dashboardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 10,
  },
  statCard: {
    width: '48%',
    margin: '1%',
    padding: 20,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    marginLeft: 15,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  statTitle: {
    fontSize: 14,
    color: 'white',
    opacity: 0.9,
  },

  // Product Management
  addButton: {
    flexDirection: 'row',
    backgroundColor: '#6a11cb',
    padding: 15,
    margin: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  productItem: {
    backgroundColor: 'white',
    margin: 10,
    padding: 15,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  productPrice: {
    fontSize: 14,
    color: '#6a11cb',
    fontWeight: '600',
  },
  productCategory: {
    fontSize: 12,
    color: '#666',
  },
  productActions: {
    flexDirection: 'row',
  },
  editButton: {
    padding: 10,
    marginLeft: 10,
  },
  deleteButton: {
    padding: 10,
    marginLeft: 10,
  },

  // Order Management
  orderItem: {
    backgroundColor: 'white',
    margin: 10,
    padding: 15,
    borderRadius: 10,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6a11cb',
  },
  orderDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  orderStatus: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  statusButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statusButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 15,
    marginRight: 5,
    marginBottom: 5,
  },
  activeStatusButton: {
    backgroundColor: '#6a11cb',
  },
  statusButtonText: {
    fontSize: 12,
    color: '#333',
  },

  // User Management
  userItem: {
    backgroundColor: 'white',
    margin: 10,
    padding: 15,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  userRole: {
    fontSize: 12,
    color: '#999',
  },
  userActions: {
    marginLeft: 10,
  },
  roleButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 15,
  },
  adminRoleButton: {
    backgroundColor: '#6a11cb',
  },
  roleButtonText: {
    fontSize: 12,
    color: '#333',
  },

  // Modal Styles
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
    fontSize: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    padding: 15,
    borderRadius: 5,
    backgroundColor: '#e0e0e0',
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: 'bold',
  },
  saveButton: {
    padding: 15,
    borderRadius: 5,
    backgroundColor: '#6a11cb',
    flex: 1,
    marginLeft: 10,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});