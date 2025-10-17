import { StyleSheet, Dimensions, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');
const isSmallScreen = width < 250;
const isMediumScreen = width >= 375 && width < 768;
const isLandscape = width > height;

export const styles = StyleSheet.create({
  // Main container styles
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    marginBottom: 20,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },

  // Header styles
  headerGradient: {
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerSmall: {
    paddingVertical: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerTextContainer: {
    marginLeft: 12,
  },
  title: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: isSmallScreen ? 18 : isMediumScreen ? 20 : 24,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: isSmallScreen ? 12 : 14,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  // Button styles
  menuButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  businessButton: {
    backgroundColor: 'rgba(52, 152, 219, 0.3)',
  },
  historyButton: {
    backgroundColor: 'rgba(231, 76, 60, 0.3)',
  },
  templateButton: {
    backgroundColor: 'rgba(155, 89, 182, 0.3)',
  },

  // Hamburger Menu styles
  menuOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 999,
  },
  menuContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: Math.min(width * 0.8, 300),
    backgroundColor: 'white',
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: {
      width: 2,
      height: 0,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  menuHeader: {
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuUserImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  menuUserInfo: {
    flex: 1,
  },
  menuUserName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  menuUserEmail: {
    fontSize: 14,
    color: '#7f8c8d',
    marginTop: 2,
  },
  menuItems: {
    flex: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f2f6',
  },
  menuItemText: {
    fontSize: 16,
    color: '#2c3e50',
    marginLeft: 12,
    flex: 1,
  },
  menuItemSignOut: {
    borderBottomWidth: 0,
  },
  menuItemSignOutText: {
    color: '#e74c3c',
  },
  menuItemClose: {
    borderBottomWidth: 0,
    backgroundColor: '#f8f9fa',
  },
  menuItemCloseText: {
    color: '#666',
  },
  menuItemPrimary: {
    backgroundColor: '#3498db',
    borderRadius: 8,
    margin: 16,
    justifyContent: 'center',
  },
  menuItemPrimaryText: {
    color: 'white',
    fontWeight: '600',
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#e9ecef',
    marginVertical: 8,
  },
  menuActions: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },

  // History Screen styles
  historyItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f2f6',
    backgroundColor: 'white',
  },
  historyItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  historyDocType: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyDocumentNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
    marginLeft: 6,
  },
  historyStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  historyStatusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'white',
  },
  historyClient: {
    fontSize: 14,
    color: '#34495e',
    marginBottom: 8,
  },
  historyItemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyDate: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  historyTotal: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
  },

  // Templates Screen styles
  templateMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f2f6',
    backgroundColor: 'white',
  },
  templateMenuItemSelected: {
    backgroundColor: '#e8f4fd',
    borderLeftWidth: 4,
    borderLeftColor: '#3498db',
  },
  templatePreview: {
    width: 60,
    height: 80,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginRight: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  templateMiniHeader: {
    height: 20,
    backgroundColor: '#3498db',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modernHeader: {
    backgroundColor: '#2c3e50',
  },
  minimalHeader: {
    backgroundColor: '#7f8c8d',
  },
  receiptHeader: {
    backgroundColor: '#27ae60',
  },
  templateMiniTitle: {
    fontSize: 8,
    fontWeight: 'bold',
    color: 'white',
  },
  templateMiniContent: {
    flex: 1,
    padding: 4,
  },
  templateMiniRow: {
    height: 3,
    backgroundColor: '#e9ecef',
    marginBottom: 2,
    borderRadius: 1,
  },
  templateInfo: {
    flex: 1,
  },
  templateName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 4,
  },
  templateDescription: {
    fontSize: 12,
    color: '#7f8c8d',
    marginBottom: 4,
  },
  selectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedText: {
    fontSize: 12,
    color: '#27ae60',
    marginLeft: 4,
    fontWeight: '500',
  },

  // Business Profile styles
  logoSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logoUpload: {
    width: 120,
    height: 120,
    borderRadius: 12,
    backgroundColor: '#f8f9fa',
    borderWidth: 2,
    borderColor: '#e9ecef',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 12,
  },
  logoImage: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  logoPlaceholder: {
    alignItems: 'center',
  },
  logoPlaceholderText: {
    marginTop: 8,
    fontSize: 14,
    color: '#7f8c8d',
  },
  removeLogoButton: {
    padding: 8,
  },
  removeLogoText: {
    color: '#e74c3c',
    fontSize: 14,
    fontWeight: '500',
  },

  // Settings Screen styles
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f2f6',
    backgroundColor: 'white',
  },
  settingsItemContent: {
    flex: 1,
    marginLeft: 12,
  },
  settingsItemTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#2c3e50',
    marginBottom: 2,
  },
  settingsItemDescription: {
    fontSize: 14,
    color: '#7f8c8d',
  },

  // Help & Support styles
  helpItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f2f6',
    backgroundColor: 'white',
  },
  helpItemContent: {
    flex: 1,
    marginLeft: 12,
  },
  helpItemTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#2c3e50',
    marginBottom: 2,
  },
  helpItemDescription: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  helpSection: {
    padding: 16,
    backgroundColor: '#f8f9fa',
    marginTop: 16,
  },
  helpSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 12,
  },
  appInfo: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
  },
  appInfoItem: {
    fontSize: 14,
    color: '#7f8c8d',
    marginBottom: 4,
  },

  // Document Type Toggle
  documentTypeToggle: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  docTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  docTypeButtonActive: {
    backgroundColor: '#3498db',
  },
  docTypeText: {
    fontSize: isSmallScreen ? 12 : 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  docTypeTextActive: {
    color: 'white',
  },

  // Quick Actions
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  quickActionsSmall: {
    flexWrap: 'wrap',
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2.84,
    elevation: 2,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  quickActionTextSmall: {
    fontSize: 10,
  },
  editToggle: {
    borderColor: '#3498db',
    borderWidth: 1,
  },
  saveButton: {
    borderColor: '#27ae60',
    borderWidth: 1,
  },
  convertButton: {
    borderColor: '#9b59b6',
    borderWidth: 1,
  },
  paidButton: {
    borderColor: '#27ae60',
    borderWidth: 1,
  },
  clearButton: {
    borderColor: '#e74c3c',
    borderWidth: 1,
  },

  // Status Bar
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2.84,
    elevation: 2,
  },
  statusInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 12,
    color: '#7f8c8d',
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'white',
  },
  documentInfo: {
    alignItems: 'flex-end',
  },
  documentNumber: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2c3e50',
  },
  documentDate: {
    fontSize: 10,
    color: '#7f8c8d',
    marginTop: 2,
  },

  // Card styles
  card: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },

  // Section styles
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: '600',
    color: '#2c3e50',
    marginLeft: 8,
  },

  // Input styles
  input: {
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: isSmallScreen ? 14 : 16,
    backgroundColor: 'white',
    color: '#2c3e50',
  },
  textArea: {
    textAlignVertical: 'top',
    minHeight: 80,
  },
  label: {
    fontSize: isSmallScreen ? 11 : 12,
    fontWeight: '500',
    color: '#7f8c8d',
    marginBottom: 6,
  },

  // Address Section
  addressSection: {
    flexDirection: isSmallScreen || isLandscape ? 'column' : 'row',
  },
  addressSectionColumn: {
    flexDirection: 'column',
  },
  addressBox: {
    flex: 1,
    marginRight: isSmallScreen || isLandscape ? 0 : 16,
  },

  // Details Section
  detailsSection: {
    padding: 20,
  },
  detailRow: {
    flexDirection: isSmallScreen || isLandscape ? 'column' : 'row',
    marginBottom: 16,
  },
  detailRowColumn: {
    flexDirection: 'column',
  },
  detailItem: {
    flex: 1,
    marginBottom: isSmallScreen || isLandscape ? 12 : 0,
  },

  // Date Input
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: 'white',
  },
  dateText: {
    flex: 1,
    fontSize: isSmallScreen ? 14 : 16,
    color: '#2c3e50',
    paddingVertical: 8,
    marginLeft: 8,
  },

  // Picker styles
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    backgroundColor: 'white',
    overflow: 'hidden',
  },
  picker: {
    color: '#2c3e50',
  },

  // Payment Methods
  paymentMethodsSection: {
    marginTop: 16,
  },
  paymentMethodsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  paymentMethodsGridSmall: {
    justifyContent: 'space-between',
  },
  paymentMethod: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e9ecef',
    backgroundColor: 'white',
    marginRight: 8,
    marginBottom: 8,
  },
  paymentMethodSmall: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginRight: 6,
    marginBottom: 6,
  },
  paymentMethodSelected: {
    backgroundColor: '#3498db',
    borderColor: '#3498db',
  },
  paymentMethodText: {
    fontSize: 12,
    color: '#7f8c8d',
    fontWeight: '500',
  },
  paymentMethodTextSmall: {
    fontSize: 10,
  },
  paymentMethodTextSelected: {
    color: 'white',
  },

  // Signature Section
  signatureSection: {
    marginTop: 16,
  },
  signatureUpload: {
    width: '100%',
    height: 100,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
    borderWidth: 2,
    borderColor: '#e9ecef',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 8,
  },
  signatureImage: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
  },
  signaturePlaceholder: {
    alignItems: 'center',
  },
  signaturePlaceholderText: {
    marginTop: 8,
    fontSize: 14,
    color: '#7f8c8d',
  },
  removeSignatureButton: {
    padding: 8,
    alignItems: 'center',
  },
  removeSignatureText: {
    color: '#e74c3c',
    fontSize: 14,
    fontWeight: '500',
  },

  // Business Info Preview
  businessInfoPreview: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  businessLogoPreview: {
    width: 80,
    height: 40,
    resizeMode: 'contain',
    marginBottom: 8,
  },
  businessName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 4,
  },
  businessAddress: {
    fontSize: 14,
    color: '#7f8c8d',
    marginBottom: 2,
  },
  businessContact: {
    fontSize: 14,
    color: '#7f8c8d',
    marginBottom: 2,
  },
  businessTax: {
    fontSize: 14,
    color: '#7f8c8d',
  },

  // Line Items
  itemsSection: {
    padding: 20,
  },
  horizontalScroll: {
    marginBottom: 16,
  },
  itemsHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  itemsHeaderText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#7f8c8d',
    textAlign: 'center',
  },
  lineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f2f6',
  },
  itemDescription: {
    flex: 3,
    marginRight: 8,
  },
  itemQuantity: {
    flex: 1,
    marginRight: 8,
    textAlign: 'center',
  },
  itemRate: {
    flex: 1,
    marginRight: 8,
    textAlign: 'center',
  },
  itemAmount: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#2c3e50',
    textAlign: 'center',
  },
  taxToggle: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e9ecef',
    backgroundColor: 'white',
    marginRight: 8,
  },
  taxToggleActive: {
    backgroundColor: '#3498db',
    borderColor: '#3498db',
  },
  taxToggleText: {
    fontSize: 12,
    color: '#7f8c8d',
    fontWeight: '500',
  },
  taxToggleTextActive: {
    color: 'white',
  },
  removeButton: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: '#e74c3c',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3498db',
    borderRadius: 8,
    padding: 16,
    marginTop: 8,
  },
  addButtonText: {
    color: 'white',
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: '600',
    marginLeft: 8,
  },

  // Totals Section
  totalsSection: {
    padding: 20,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  totalLabel: {
    fontSize: isSmallScreen ? 14 : 16,
    color: '#7f8c8d',
    flex: 2,
  },
  totalValue: {
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: '500',
    color: '#2c3e50',
    flex: 1,
    textAlign: 'right',
  },
  taxInput: {
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 8,
    height: isSmallScreen ? 32 : 40,
  },
  calculatedAmount: {
    fontSize: isSmallScreen ? 11 : 12,
    color: '#7f8c8d',
    flex: 1,
    textAlign: 'right',
  },
  grandTotal: {
    borderTopWidth: 2,
    borderTopColor: '#e9ecef',
    paddingTop: 12,
    marginTop: 8,
  },
  grandTotalLabel: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  grandTotalValue: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: 'bold',
    color: '#2c3e50',
  },

  // Notes Section
  notesSection: {
    flexDirection: isSmallScreen || isLandscape ? 'column' : 'row',
    padding: 20,
  },
  notesSectionColumn: {
    flexDirection: 'column',
  },
  notesBox: {
    flex: 1,
    marginRight: isSmallScreen || isLandscape ? 0 : 16,
  },

  // Action Buttons
  actionButtons: {
    flexDirection: isSmallScreen || isLandscape ? 'column' : 'row',
    paddingHorizontal: 16,
    marginTop: 8,
  },
  actionButtonsColumn: {
    flexDirection: 'column',
  },
  actionButtonLarge: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    marginHorizontal: isSmallScreen || isLandscape ? 0 : 4,
    marginBottom: isSmallScreen || isLandscape ? 8 : 0,
  },
  actionButtonLargeText: {
    color: 'white',
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  previewButton: {
    backgroundColor: '#3498db',
  },
  shareButton: {
    backgroundColor: '#9b59b6',
  },
  downloadButton: {
    backgroundColor: '#27ae60',
  },

  // Footer
  footer: {
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    fontSize: isSmallScreen ? 11 : 12,
    color: '#7f8c8d',
    textAlign: 'center',
  },

  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    backgroundColor: '#f8f9fa',
  },
  modalTitle: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: '600',
    color: '#2c3e50',
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
  modalActions: {
    flexDirection: isSmallScreen ? 'column' : 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
    backgroundColor: '#f8f9fa',
  },
  modalActionsColumn: {
    flexDirection: 'column',
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: isSmallScreen ? 0 : 4,
    marginBottom: isSmallScreen ? 8 : 0,
  },
  primaryButton: {
    backgroundColor: '#3498db',
  },
  secondaryButton: {
    backgroundColor: '#95a5a6',
  },
  modalButtonText: {
    color: 'white',
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: '600',
  },

  // Business Setup
  businessSetupContainer: {
    flex: 1,
    padding: 16,
  },
  row: {
    flexDirection: 'row',
  },
  flex1: {
    flex: 1,
  },

  // Templates Container
  templatesContainer: {
    flex: 1,
    padding: 16,
  },
  templatesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  templatesGridSmall: {
    justifyContent: 'center',
  },
  templateCard: {
    width: isSmallScreen ? '100%' : '48%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#e9ecef',
    alignItems: 'center',
  },
  templateCardSmall: {
    width: '100%',
  },
  templateCardSelected: {
    borderColor: '#3498db',
    backgroundColor: '#e8f4fd',
  },

  // History Container
  historyContainer: {
    flex: 1,
  },

  // Preview Container
  previewContainer: {
    flex: 1,
  },
  pdfPreview: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  previewTitle: {
    fontSize: isSmallScreen ? 18 : 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 16,
  },
  previewNote: {
    fontSize: 14,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 20,
    fontStyle: 'italic',
  },
  previewLogo: {
    width: 120,
    height: 60,
    resizeMode: 'contain',
    alignSelf: 'center',
    marginBottom: 20,
  },
  previewSection: {
    marginBottom: 20,
  },
  previewText: {
    fontSize: isSmallScreen ? 14 : 16,
    color: '#2c3e50',
    lineHeight: 20,
  },
  previewSignature: {
    width: 200,
    height: 80,
    resizeMode: 'contain',
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    marginTop: 8,
  },

  // Empty State
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: '600',
    color: '#7f8c8d',
    textAlign: 'center',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: isSmallScreen ? 14 : 16,
    color: '#bdc3c7',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },

  // Landing Page styles
  landingContainer: {
    flex: 1,
  },
  landingGradient: {
    flex: 1,
  },
  landingHeader: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  landingLogo: {
    fontSize: 48,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  landingTagline: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  heroSection: {
    padding: 40,
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: isSmallScreen ? 28 : 36,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: isSmallScreen ? 34 : 44,
  },
  heroSubtitle: {
    fontSize: isSmallScreen ? 16 : 18,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 24,
  },
  featureGrid: {
    flexDirection: isSmallScreen ? 'column' : 'row',
    justifyContent: 'center',
    width: '100%',
    margin: 1,
  },
  featureGridSmall: {
    width: '100%',
  },
  featureItem: {
    flexDirection: 'column',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    marginBottom: isSmallScreen ? 16 : 0,
    marginHorizontal: isSmallScreen ? 0 : 8,
    flex: 1,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    marginTop: 12,
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 20,
  },
  ctaSection: {
    padding: 40,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    margin: 20,
    borderRadius: 20,
  },
  ctaTitle: {
    fontSize: isSmallScreen ? 24 : 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 12,
  },
  ctaSubtitle: {
    fontSize: isSmallScreen ? 16 : 18,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  ctaButtons: {
    flexDirection: isSmallScreen ? 'column' : 'row',
    marginBottom: 30,
  },
  ctaButtonPrimary: {
    backgroundColor: 'white',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginHorizontal: isSmallScreen ? 0 : 8,
    marginBottom: isSmallScreen ? 12 : 0,
    minWidth: 200,
  },
  ctaButtonPrimaryText: {
    color: '#3498db',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  ctaButtonSecondary: {
    backgroundColor: 'transparent',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'white',
    marginHorizontal: isSmallScreen ? 0 : 8,
    minWidth: 200,
  },
  ctaButtonSecondaryText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  benefitsList: {
    alignItems: 'flex-start',
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  benefitText: {
    color: 'white',
    fontSize: 16,
    marginLeft: 8,
  },
  landingFooter: {
    padding: 20,
    alignItems: 'center',
  },
});