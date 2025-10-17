import React, { useState, useRef, useCallback, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Alert,
  Platform,
  KeyboardAvoidingView,
  Animated,
  Modal,
  ActivityIndicator,
  RefreshControl,
  useWindowDimensions,
  Image
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SignedIn, SignedOut, useUser, useClerk } from '@clerk/clerk-expo';
import { Link } from 'expo-router';
import { styles } from '../Theme/Styles';

interface LineItem {
  id: string;
  description: string;
  quantity: string;
  rate: string;
  amount: string;
  taxIncluded: boolean;
}

interface BusinessDetails {
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
  email: string;
  website: string;
  taxId: string;
  registrationNumber: string;
  logo?: string;
}

interface DocumentData {
  business: BusinessDetails;
  from: string;
  to: string;
  number: string;
  date: string;
  dueDate: string;
  items: LineItem[];
  tax: string;
  discount: string;
  shipping: string;
  total: string;
  notes: string;
  terms: string;
  currency: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'accepted' | 'expired' | 'refunded';
  template: 'classic' | 'modern' | 'minimal' | 'receipt';
  logo?: string;
  paymentMethods: string[];
  lateFee: string;
  documentType: 'invoice' | 'estimate' | 'receipt';
  estimateExpiry: string;
  deposit: string;
  paymentDate: string;
  paymentMethod: string;
  receiptNumber: string;
  customerSignature?: string;
}

interface SavedDocument extends DocumentData {
  id: string;
  createdAt: string;
  lastModified: string;
}

const CURRENCIES = [
  { code: 'NIG', symbol: '₦', name: 'Nigerian Naira' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'GHS', symbol: '₵', name: 'Ghanaian Cedi' },
  { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand' },
];

const PAYMENT_METHODS = ['Bank Transfer', 'Credit Card', 'PayPal', 'Cash', 'Check', 'Stripe', 'Venmo', 'Zelle'];
const RECEIPT_PAYMENT_METHODS = ['Cash', 'Credit Card', 'Debit Card', 'Check', 'Bank Transfer', 'Mobile Payment'];

// History Screen Component
const HistoryScreen = ({ 
  isVisible, 
  onClose, 
  savedDocuments, 
  onLoadDocument,
  getStatusColor,
  getStatusText,
  getCurrencySymbol 
}: { 
  isVisible: boolean; 
  onClose: () => void; 
  savedDocuments: SavedDocument[];
  onLoadDocument: (document: SavedDocument) => void;
  getStatusColor: (status: string) => string;
  getStatusText: (status: string, documentType: string) => string;
  getCurrencySymbol: () => string;
}) => {
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 375;
  const slideAnim = useRef(new Animated.Value(-300)).current;

  useEffect(() => {
    if (isVisible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -300,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <SignedIn>
      <TouchableOpacity 
        style={styles.menuOverlay}
        onPress={onClose}
      />
      <Animated.View 
        style={[
          styles.menuContainer,
          { transform: [{ translateX: slideAnim }] }
        ]}
      >
        <View style={styles.menuHeader}>
          <Ionicons name="time-outline" size={24} color="#3498db" />
          <View style={styles.menuUserInfo}>
            <Text style={styles.menuUserName}>
              Document History
            </Text>
            <Text style={styles.menuUserEmail}>
              {savedDocuments.length} saved documents
            </Text>
          </View>
        </View>

        <ScrollView style={styles.menuItems}>
          {savedDocuments.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="document-outline" size={48} color="#bdc3c7" />
              <Text style={styles.emptyStateText}>
                No saved documents yet
              </Text>
              <Text style={styles.emptyStateSubtext}>
                Create and save your first document to see it here
              </Text>
            </View>
          ) : (
            savedDocuments.map(document => (
              <TouchableOpacity
                key={document.id}
                style={styles.historyItem}
                onPress={() => {
                  onLoadDocument(document);
                  onClose();
                }}
              >
                <View style={styles.historyItemHeader}>
                  <View style={styles.historyDocType}>
                    <Ionicons 
                      name={document.documentType === 'invoice' ? 'document-text' : 
                            document.documentType === 'estimate' ? 'calculator' : 'receipt'} 
                      size={16} 
                      color={document.documentType === 'invoice' ? '#3498db' : 
                             document.documentType === 'estimate' ? '#e67e22' : '#27ae60'} 
                    />
                    <Text style={styles.historyDocumentNumber}>
                      {document.documentType === 'receipt' ? document.receiptNumber : document.number}
                    </Text>
                  </View>
                  <View style={[
                    styles.historyStatusBadge, 
                    { backgroundColor: getStatusColor(document.status) }
                  ]}>
                    <Text style={styles.historyStatusText}>
                      {getStatusText(document.status, document.documentType)}
                    </Text>
                  </View>
                </View>
                <Text style={styles.historyClient}>
                  {document.to.split('\n')[0]}
                </Text>
                <View style={styles.historyItemFooter}>
                  <Text style={styles.historyDate}>
                    {new Date(document.documentType === 'receipt' ? document.paymentDate : document.date).toLocaleDateString()}
                  </Text>
                  <Text style={styles.historyTotal}>
                    {getCurrencySymbol()}{document.total}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>

        <TouchableOpacity 
          style={[styles.menuItem, styles.menuItemClose]} 
          onPress={onClose}
        >
          <Ionicons name="close-circle-outline" size={20} color="#666" />
          <Text style={[styles.menuItemText, styles.menuItemCloseText]}>
            Close History
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </SignedIn>
  );
};

// Templates Screen Component
const TemplatesScreen = ({ 
  isVisible, 
  onClose, 
  currentTemplate,
  onSelectTemplate,
  documentType 
}: { 
  isVisible: boolean; 
  onClose: () => void; 
  currentTemplate: string;
  onSelectTemplate: (template: 'classic' | 'modern' | 'minimal' | 'receipt') => void;
  documentType: string;
}) => {
  const slideAnim = useRef(new Animated.Value(-300)).current;

  useEffect(() => {
    if (isVisible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -300,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <SignedIn>
      <TouchableOpacity 
        style={styles.menuOverlay}
        onPress={onClose}
      />
      <Animated.View 
        style={[
          styles.menuContainer,
          { transform: [{ translateX: slideAnim }] }
        ]}
      >
        <View style={styles.menuHeader}>
          <Ionicons name="grid-outline" size={24} color="#3498db" />
          <View style={styles.menuUserInfo}>
            <Text style={styles.menuUserName}>
              Choose Template
            </Text>
            <Text style={styles.menuUserEmail}>
              Select a design for your document
            </Text>
          </View>
        </View>

        <ScrollView style={styles.menuItems}>
          {(['classic', 'modern', 'minimal', 'receipt'] as const).map(template => (
            <TouchableOpacity
              key={template}
              style={[
                styles.templateMenuItem,
                currentTemplate === template && styles.templateMenuItemSelected
              ]}
              onPress={() => {
                onSelectTemplate(template);
                onClose();
              }}
            >
              <View style={styles.templatePreview}>
                <View style={[
                  styles.templateMiniHeader,
                  template === 'modern' && styles.modernHeader,
                  template === 'minimal' && styles.minimalHeader,
                  template === 'receipt' && styles.receiptHeader
                ]}>
                  <Text style={styles.templateMiniTitle}>
                    {documentType === 'invoice' ? 'INVOICE' : 
                     documentType === 'estimate' ? 'ESTIMATE' : 'RECEIPT'}
                  </Text>
                </View>
                <View style={styles.templateMiniContent}>
                  <View style={styles.templateMiniRow} />
                  <View style={styles.templateMiniRow} />
                  <View style={styles.templateMiniRow} />
                </View>
              </View>
              <View style={styles.templateInfo}>
                <Text style={styles.templateName}>
                  {template.charAt(0).toUpperCase() + template.slice(1)}
                </Text>
                <Text style={styles.templateDescription}>
                  {template === 'classic' && 'Professional business style'}
                  {template === 'modern' && 'Clean and contemporary design'}
                  {template === 'minimal' && 'Simple and elegant layout'}
                  {template === 'receipt' && 'Compact receipt format'}
                </Text>
                {currentTemplate === template && (
                  <View style={styles.selectedBadge}>
                    <Ionicons name="checkmark-circle" size={16} color="#27ae60" />
                    <Text style={styles.selectedText}>Selected</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <TouchableOpacity 
          style={[styles.menuItem, styles.menuItemClose]} 
          onPress={onClose}
        >
          <Ionicons name="close-circle-outline" size={20} color="#666" />
          <Text style={[styles.menuItemText, styles.menuItemCloseText]}>
            Close Templates
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </SignedIn>
  );
};

// Business Profile Screen Component
const BusinessProfileScreen = ({ 
  isVisible, 
  onClose, 
  businessDetails,
  onBusinessDetailChange,
  pickImage 
}: { 
  isVisible: boolean; 
  onClose: () => void; 
  businessDetails: BusinessDetails;
  onBusinessDetailChange: (field: keyof BusinessDetails, value: string) => void;
  pickImage: (type: 'logo') => void;
}) => {
  const slideAnim = useRef(new Animated.Value(-300)).current;

  useEffect(() => {
    if (isVisible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -300,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <SignedIn>
      <TouchableOpacity 
        style={styles.menuOverlay}
        onPress={onClose}
      />
      <Animated.View 
        style={[
          styles.menuContainer,
          { transform: [{ translateX: slideAnim }] }
        ]}
      >
        <View style={styles.menuHeader}>
          <Ionicons name="business-outline" size={24} color="#3498db" />
          <View style={styles.menuUserInfo}>
            <Text style={styles.menuUserName}>
              Business Profile
            </Text>
            <Text style={styles.menuUserEmail}>
              Manage your business information
            </Text>
          </View>
        </View>

        <ScrollView style={styles.menuItems}>
          {/* Logo Upload */}
          <View style={styles.logoSection}>
            <Text style={styles.label}>Business Logo</Text>
            <TouchableOpacity 
              style={styles.logoUpload}
              onPress={() => pickImage('logo')}
            >
              {businessDetails.logo ? (
                <Image 
                  source={{ uri: businessDetails.logo }} 
                  style={styles.logoImage} 
                />
              ) : (
                <View style={styles.logoPlaceholder}>
                  <Ionicons name="camera-outline" size={32} color="#666" />
                  <Text style={styles.logoPlaceholderText}>Add Logo</Text>
                </View>
              )}
            </TouchableOpacity>
            {businessDetails.logo && (
              <TouchableOpacity 
                style={styles.removeLogoButton}
                onPress={() => onBusinessDetailChange('logo', '')}
              >
                <Text style={styles.removeLogoText}>Remove Logo</Text>
              </TouchableOpacity>
            )}
          </View>

          <TextInput
            style={styles.input}
            placeholder="Business Name *"
            value={businessDetails.name}
            onChangeText={(text) => onBusinessDetailChange('name', text)}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Address *"
            value={businessDetails.address}
            onChangeText={(text) => onBusinessDetailChange('address', text)}
          />
          
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.flex1]}
              placeholder="City *"
              value={businessDetails.city}
              onChangeText={(text) => onBusinessDetailChange('city', text)}
            />
            <TextInput
              style={[styles.input, styles.flex1, { marginLeft: 8 }]}
              placeholder="State *"
              value={businessDetails.state}
              onChangeText={(text) => onBusinessDetailChange('state', text)}
            />
          </View>
          
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.flex1]}
              placeholder="ZIP Code *"
              value={businessDetails.zipCode}
              onChangeText={(text) => onBusinessDetailChange('zipCode', text)}
            />
            <TextInput
              style={[styles.input, styles.flex1, { marginLeft: 8 }]}
              placeholder="Country *"
              value={businessDetails.country}
              onChangeText={(text) => onBusinessDetailChange('country', text)}
            />
          </View>

          <TextInput
            style={styles.input}
            placeholder="Phone *"
            value={businessDetails.phone}
            onChangeText={(text) => onBusinessDetailChange('phone', text)}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Email *"
            value={businessDetails.email}
            onChangeText={(text) => onBusinessDetailChange('email', text)}
            keyboardType="email-address"
          />
          
          <TextInput
            style={styles.input}
            placeholder="Website"
            value={businessDetails.website}
            onChangeText={(text) => onBusinessDetailChange('website', text)}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Tax ID"
            value={businessDetails.taxId}
            onChangeText={(text) => onBusinessDetailChange('taxId', text)}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Registration Number"
            value={businessDetails.registrationNumber}
            onChangeText={(text) => onBusinessDetailChange('registrationNumber', text)}
          />
        </ScrollView>

        <View style={styles.menuActions}>
          <TouchableOpacity 
            style={[styles.menuItem, styles.menuItemPrimary]} 
            onPress={onClose}
          >
            <Ionicons name="save-outline" size={20} color="white" />
            <Text style={[styles.menuItemText, styles.menuItemPrimaryText]}>
              Save Details
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.menuItem, styles.menuItemClose]} 
            onPress={onClose}
          >
            <Ionicons name="close-circle-outline" size={20} color="#666" />
            <Text style={[styles.menuItemText, styles.menuItemCloseText]}>
              Close Profile
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </SignedIn>
  );
};

// Settings Screen Component
const SettingsScreen = ({ 
  isVisible, 
  onClose 
}: { 
  isVisible: boolean; 
  onClose: () => void; 
}) => {
  const slideAnim = useRef(new Animated.Value(-300)).current;

  useEffect(() => {
    if (isVisible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -300,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <SignedIn>
      <TouchableOpacity 
        style={styles.menuOverlay}
        onPress={onClose}
      />
      <Animated.View 
        style={[
          styles.menuContainer,
          { transform: [{ translateX: slideAnim }] }
        ]}
      >
        <View style={styles.menuHeader}>
          <Ionicons name="settings-outline" size={24} color="#3498db" />
          <View style={styles.menuUserInfo}>
            <Text style={styles.menuUserName}>
              Settings
            </Text>
            <Text style={styles.menuUserEmail}>
              Configure your preferences
            </Text>
          </View>
        </View>

        <ScrollView style={styles.menuItems}>
          <TouchableOpacity style={styles.settingsItem}>
            <Ionicons name="notifications-outline" size={20} color="#333" />
            <View style={styles.settingsItemContent}>
              <Text style={styles.settingsItemTitle}>Notifications</Text>
              <Text style={styles.settingsItemDescription}>Manage document notifications</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingsItem}>
            <Ionicons name="language-outline" size={20} color="#333" />
            <View style={styles.settingsItemContent}>
              <Text style={styles.settingsItemTitle}>Language</Text>
              <Text style={styles.settingsItemDescription}>English (US)</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingsItem}>
            <Ionicons name="color-palette-outline" size={20} color="#333" />
            <View style={styles.settingsItemContent}>
              <Text style={styles.settingsItemTitle}>Theme</Text>
              <Text style={styles.settingsItemDescription}>Light mode</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingsItem}>
            <Ionicons name="cloud-download-outline" size={20} color="#333" />
            <View style={styles.settingsItemContent}>
              <Text style={styles.settingsItemTitle}>Backup & Sync</Text>
              <Text style={styles.settingsItemDescription}>Auto-save enabled</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingsItem}>
            <Ionicons name="lock-closed-outline" size={20} color="#333" />
            <View style={styles.settingsItemContent}>
              <Text style={styles.settingsItemTitle}>Privacy & Security</Text>
              <Text style={styles.settingsItemDescription}>Manage data privacy</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingsItem}>
            <Ionicons name="document-text-outline" size={20} color="#333" />
            <View style={styles.settingsItemContent}>
              <Text style={styles.settingsItemTitle}>Default Templates</Text>
              <Text style={styles.settingsItemDescription}>Set default document templates</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#666" />
          </TouchableOpacity>
        </ScrollView>

        <TouchableOpacity 
          style={[styles.menuItem, styles.menuItemClose]} 
          onPress={onClose}
        >
          <Ionicons name="close-circle-outline" size={20} color="#666" />
          <Text style={[styles.menuItemText, styles.menuItemCloseText]}>
            Close Settings
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </SignedIn>
  );
};

// Help & Support Screen Component
const HelpSupportScreen = ({ 
  isVisible, 
  onClose 
}: { 
  isVisible: boolean; 
  onClose: () => void; 
}) => {
  const slideAnim = useRef(new Animated.Value(-300)).current;

  useEffect(() => {
    if (isVisible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -300,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <SignedIn>
      <TouchableOpacity 
        style={styles.menuOverlay}
        onPress={onClose}
      />
      <Animated.View 
        style={[
          styles.menuContainer,
          { transform: [{ translateX: slideAnim }] }
        ]}
      >
        <View style={styles.menuHeader}>
          <Ionicons name="help-circle-outline" size={24} color="#3498db" />
          <View style={styles.menuUserInfo}>
            <Text style={styles.menuUserName}>
              Help & Support
            </Text>
            <Text style={styles.menuUserEmail}>
              Get help and support
            </Text>
          </View>
        </View>

        <ScrollView style={styles.menuItems}>
          <TouchableOpacity style={styles.helpItem}>
            <Ionicons name="book-outline" size={20} color="#333" />
            <View style={styles.helpItemContent}>
              <Text style={styles.helpItemTitle}>User Guide</Text>
              <Text style={styles.helpItemDescription}>Learn how to use the app</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.helpItem}>
            <Ionicons name="chatbubble-ellipses-outline" size={20} color="#333" />
            <View style={styles.helpItemContent}>
              <Text style={styles.helpItemTitle}>FAQs</Text>
              <Text style={styles.helpItemDescription}>Frequently asked questions</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.helpItem}>
            <Ionicons name="mail-outline" size={20} color="#333" />
            <View style={styles.helpItemContent}>
              <Text style={styles.helpItemTitle}>Contact Support</Text>
              <Text style={styles.helpItemDescription}>Get in touch with our team</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.helpItem}>
            <Ionicons name="bug-outline" size={20} color="#333" />
            <View style={styles.helpItemContent}>
              <Text style={styles.helpItemTitle}>Report a Bug</Text>
              <Text style={styles.helpItemDescription}>Found an issue? Let us know</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.helpItem}>
            <Ionicons name="heart-outline" size={20} color="#333" />
            <View style={styles.helpItemContent}>
              <Text style={styles.helpItemTitle}>Rate the App</Text>
              <Text style={styles.helpItemDescription}>Share your feedback</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#666" />
          </TouchableOpacity>

          <View style={styles.helpSection}>
            <Text style={styles.helpSectionTitle}>App Information</Text>
            <View style={styles.appInfo}>
              <Text style={styles.appInfoItem}>Version: 4.0.0</Text>
              <Text style={styles.appInfoItem}>Build: 2024.01</Text>
              <Text style={styles.appInfoItem}>Roy Document Generator</Text>
            </View>
          </View>
        </ScrollView>

        <TouchableOpacity 
          style={[styles.menuItem, styles.menuItemClose]} 
          onPress={onClose}
        >
          <Ionicons name="close-circle-outline" size={20} color="#666" />
          <Text style={[styles.menuItemText, styles.menuItemCloseText]}>
            Close Help
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </SignedIn>
  );
};

// Main Hamburger Menu Component
const HamburgerMenu = ({ 
  isVisible, 
  onClose, 
  onSignOut,
  onShowHistory,
  onShowTemplates,
  onShowBusinessProfile,
  onShowSettings,
  onShowHelpSupport 
}: { 
  isVisible: boolean; 
  onClose: () => void; 
  onSignOut: () => void;
  onShowHistory: () => void;
  onShowTemplates: () => void;
  onShowBusinessProfile: () => void;
  onShowSettings: () => void;
  onShowHelpSupport: () => void;
}) => {
  const { user } = useUser();
  const slideAnim = useRef(new Animated.Value(-300)).current;

  useEffect(() => {
    if (isVisible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -300,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <SignedIn>
      <TouchableOpacity 
        style={styles.menuOverlay}
        onPress={onClose}
      />
      <Animated.View 
        style={[
          styles.menuContainer,
          { transform: [{ translateX: slideAnim }] }
        ]}
      >
        <View style={styles.menuHeader}>
          <Image 
            source={{ uri: user?.imageUrl }} 
            style={styles.menuUserImage}
          />
          <View style={styles.menuUserInfo}>
            <Text style={styles.menuUserName}>
              {user?.firstName} {user?.lastName}
            </Text>
            <Text style={styles.menuUserEmail}>
              {user?.emailAddresses[0]?.emailAddress}
            </Text>
          </View>
        </View>

        <ScrollView style={styles.menuItems}>
          <TouchableOpacity style={styles.menuItem} onPress={onClose}>
            <Ionicons name="document-text-outline" size={20} color="#333" />
            <Text style={styles.menuItemText}>Documents</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={onShowHistory}>
            <Ionicons name="time-outline" size={20} color="#333" />
            <Text style={styles.menuItemText}>History</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={onShowTemplates}>
            <Ionicons name="grid-outline" size={20} color="#333" />
            <Text style={styles.menuItemText}>Templates</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={onShowBusinessProfile}>
            <Ionicons name="business-outline" size={20} color="#333" />
            <Text style={styles.menuItemText}>Business Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={onShowSettings}>
            <Ionicons name="settings-outline" size={20} color="#333" />
            <Text style={styles.menuItemText}>Settings</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={onShowHelpSupport}>
            <Ionicons name="help-circle-outline" size={20} color="#333" />
            <Text style={styles.menuItemText}>Help & Support</Text>
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          <TouchableOpacity 
            style={[styles.menuItem, styles.menuItemSignOut]} 
            onPress={onSignOut}
          >
            <Ionicons name="log-out-outline" size={20} color="#e74c3c" />
            <Text style={[styles.menuItemText, styles.menuItemSignOutText]}>
              Sign Out
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </Animated.View>
    </SignedIn>
  );
};

// Landing Page Component for Non-Users
const LandingPage = () => {
  return (
    <SignedOut>
      <ScrollView>
      <View style={styles.landingContainer}>
        <LinearGradient
          colors={['#3498db', '#2980b9', '#1f639b']}
          style={styles.landingGradient}
        >
          {/* Header */}
          <View style={styles.landingHeader}>
            <Text style={styles.landingLogo}>ROY</Text>
            <Text style={styles.landingTagline}>Document Generator</Text>
          </View>

          {/* Hero Section */}
          <View style={styles.heroSection}>
            <Text style={styles.heroTitle}>
              Professional Documents,{'\n'}Made Simple
            </Text>
            <Text style={styles.heroSubtitle}>
              Create beautiful invoices, estimates, and receipts in minutes.{'\n'}
              No design skills required.
            </Text>
            
            <View style={styles.featureGrid}>
              <View style={styles.featureItem}>
                <Ionicons name="document-text" size={32} color="#3498db" />
                <Text style={styles.featureTitle}>Invoices</Text>
                <Text style={styles.featureDescription}>
                  Professional invoices with automatic calculations
                </Text>
              </View>
              
              <View style={styles.featureItem}>
                <Ionicons name="calculator" size={32} color="#e67e22" />
                <Text style={styles.featureTitle}>Estimates</Text>
                <Text style={styles.featureDescription}>
                  Accurate estimates with expiry tracking
                </Text>
              </View>
              
              <View style={styles.featureItem}>
                <Ionicons name="receipt" size={32} color="#27ae60" />
                <Text style={styles.featureTitle}>Receipts</Text>
                <Text style={styles.featureDescription}>
                  Instant receipts with payment confirmation
                </Text>
              </View>
            </View>
          </View>

          {/* CTA Section */}
          <View style={styles.ctaSection}>
            <Text style={styles.ctaTitle}>
              Ready to Create Your First Document?
            </Text>
            <Text style={styles.ctaSubtitle}>
              Join thousands of professionals who use Roy Document Generator
            </Text>
            
            <View style={styles.ctaButtons}>
              <Link href="/(auth)/sign-up" asChild>
                <TouchableOpacity style={styles.ctaButtonPrimary}>
                  <Text style={styles.ctaButtonPrimaryText}>Get Started Free</Text>
                </TouchableOpacity>
              </Link>
              
              <Link href="/(auth)/sign-in" asChild>
                <TouchableOpacity style={styles.ctaButtonSecondary}>
                  <Text style={styles.ctaButtonSecondaryText}>Sign In</Text>
                </TouchableOpacity>
              </Link>
            </View>
            
            <View style={styles.benefitsList}>
              <View style={styles.benefitItem}>
                <Ionicons name="checkmark-circle" size={20} color="#27ae60" />
                <Text style={styles.benefitText}>No credit card required</Text>
              </View>
              <View style={styles.benefitItem}>
                <Ionicons name="checkmark-circle" size={20} color="#27ae60" />
                <Text style={styles.benefitText}>Free forever plan</Text>
              </View>
              <View style={styles.benefitItem}>
                <Ionicons name="checkmark-circle" size={20} color="#27ae60" />
                <Text style={styles.benefitText}>Professional templates</Text>
              </View>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.landingFooter}>
            <Text style={styles.footerText}>
              © 2024 Roy Document Generator. All rights reserved.
            </Text>
          </View>
        </LinearGradient>
      </View>
      </ScrollView>
    </SignedOut>
      
  );
};

export default function RoyInvoice() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const [isEditing, setIsEditing] = useState(true);
  const [showDatePicker, setShowDatePicker] = useState<'date' | 'dueDate' | 'estimateExpiry' | 'paymentDate' | null>(null);
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showBusinessSetup, setShowBusinessSetup] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHelpSupport, setShowHelpSupport] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [savedDocuments, setSavedDocuments] = useState<SavedDocument[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  
  const { width, height } = useWindowDimensions();
  const isSmallScreen = width < 375;
  const isMediumScreen = width >= 375 && width < 768;
  const isLargeScreen = width >= 768;
  const isLandscape = width > height;
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  const [documentData, setDocumentData] = useState<DocumentData>({
    business: {
      name: 'Your Business Name',
      address: '123 Business Street',
      city: 'Your City',
      state: 'State',
      zipCode: '12345',
      country: 'United States',
      phone: '(555) 123-4567',
      email: user?.emailAddresses[0]?.emailAddress || 'contact@yourbusiness.com',
      website: 'www.yourbusiness.com',
      taxId: 'TAX-ID-123',
      registrationNumber: 'REG-456'
    },
    from: `Your Company Name\n123 Business St\nCity, State 12345\nEmail: ${user?.emailAddresses[0]?.emailAddress || 'contact@company.com'}\nPhone: (555) 123-4567`,
    to: 'Client Company\n456 Client Ave\nCity, State 67890\nEmail: client@company.com',
    number: `INV-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    items: [
      { id: '1', description: 'Web Development Services', quantity: '10', rate: '75.00', amount: '750.00', taxIncluded: false },
      { id: '2', description: 'Consulting Hours', quantity: '5', rate: '100.00', amount: '500.00', taxIncluded: false },
    ],
    tax: '10',
    discount: '0',
    shipping: '0',
    total: '1375.00',
    notes: 'Thank you for your business!',
    terms: 'Payment due within 30 days. Late fees apply after due date.',
    currency: 'USD',
    status: 'draft',
    template: 'modern',
    paymentMethods: ['Bank Transfer', 'Credit Card'],
    lateFee: '2',
    documentType: 'invoice',
    estimateExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    deposit: '50',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'Credit Card',
    receiptNumber: `RCP-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`
  });

  // Update business email when user loads
  useEffect(() => {
    if (user?.emailAddresses[0]?.emailAddress) {
      setDocumentData(prev => ({
        ...prev,
        business: {
          ...prev.business,
          email: user.emailAddresses[0].emailAddress
        },
        from: prev.from.replace(/Email: [^\n]+/, `Email: ${user.emailAddresses[0].emailAddress}`)
      }));
    }
  }, [user]);

  // Responsive style calculations
  const responsiveStyles = {
    titleFontSize: isSmallScreen ? 18 : isMediumScreen ? 20 : 24,
    subtitleFontSize: isSmallScreen ? 12 : 14,
    sectionTitleFontSize: isSmallScreen ? 16 : 18,
    inputFontSize: isSmallScreen ? 14 : 16,
    labelFontSize: isSmallScreen ? 11 : 12,
    containerPadding: isSmallScreen ? 12 : 16,
    sectionMargin: isSmallScreen ? 12 : 16,
    itemSpacing: isSmallScreen ? 8 : 12,
    cardPadding: isSmallScreen ? 12 : 20,
    buttonPadding: isSmallScreen ? 12 : 16,
    inputHeight: isSmallScreen ? 40 : 48,
    headerHeight: isSmallScreen ? 80 : 100,
    quickActionHeight: isSmallScreen ? 36 : 44,
    iconButtonSize: isSmallScreen ? 36 : 44,
  };

  // Load saved documents on component mount
  useEffect(() => {
    loadSavedDocuments();
    animateEntrance();
  }, []);

  const animateEntrance = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const loadSavedDocuments = async () => {
    try {
      // In a real app, you would load from AsyncStorage or a database
      setRefreshing(false);
    } catch (error) {
      console.error('Error loading documents:', error);
    }
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            setShowMenu(false);
            signOut();
          },
        },
      ]
    );
  };

  const generateId = () => Math.random().toString(36).substr(2, 9);

  const addLineItem = () => {
    setDocumentData(prev => ({
      ...prev,
      items: [...prev.items, { 
        id: generateId(), 
        description: '', 
        quantity: '1', 
        rate: '0.00', 
        amount: '0.00',
        taxIncluded: false
      }]
    }));
  };

  const updateLineItem = useCallback((id: string, field: keyof LineItem, value: string | boolean) => {
    const updatedItems = documentData.items.map(item => {
      if (item.id === id) {
        const updatedItem = { ...item, [field]: value };
        
        if (field === 'quantity' || field === 'rate') {
          const quantity = parseFloat(updatedItem.quantity) || 0;
          const rate = parseFloat(updatedItem.rate) || 0;
          updatedItem.amount = (quantity * rate).toFixed(2);
        }
        
        return updatedItem;
      }
      return item;
    });
    
    setDocumentData(prev => ({ ...prev, items: updatedItems }));
    calculateTotals(updatedItems);
  }, [documentData.items]);

  const removeLineItem = (id: string) => {
    if (documentData.items.length > 1) {
      const updatedItems = documentData.items.filter(item => item.id !== id);
      setDocumentData(prev => ({ ...prev, items: updatedItems }));
      calculateTotals(updatedItems);
    } else {
      Alert.alert('Cannot Remove', 'Document must have at least one item.');
    }
  };

  const calculateTotals = useCallback((items: LineItem[]) => {
    const subtotal = items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    
    const taxableAmount = items.reduce((sum, item) => 
      sum + (item.taxIncluded ? 0 : (parseFloat(item.amount) || 0)), 0);
    
    const taxAmount = taxableAmount * (parseFloat(documentData.tax) / 100);
    const discountAmount = subtotal * (parseFloat(documentData.discount) / 100);
    const shippingAmount = parseFloat(documentData.shipping) || 0;
    const total = subtotal + taxAmount - discountAmount + shippingAmount;
    
    setDocumentData(prev => ({
      ...prev,
      total: total.toFixed(2)
    }));
  }, [documentData.tax, documentData.discount, documentData.shipping]);

  const handleInputChange = useCallback((field: keyof DocumentData, value: string | string[] | 'invoice' | 'estimate' | 'receipt') => {
    setDocumentData(prev => {
      const newData = { ...prev, [field]: value };
      
      if (field === 'documentType') {
        let prefix = 'INV';
        if (value === 'estimate') prefix = 'EST';
        if (value === 'receipt') prefix = 'RCP';
        
        newData.number = `${prefix}-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
        
        if (value === 'estimate') {
          newData.status = 'draft';
        } else if (value === 'receipt') {
          newData.status = 'paid';
          newData.receiptNumber = `RCP-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
        } else {
          newData.status = 'draft';
        }
      }
      
      return newData;
    });
    
    if (field === 'tax' || field === 'discount' || field === 'shipping' || field === 'deposit') {
      calculateTotals(documentData.items);
    }
  }, [calculateTotals, documentData.items]);

  const handleBusinessDetailChange = useCallback((field: keyof BusinessDetails, value: string) => {
    setDocumentData(prev => ({
      ...prev,
      business: {
        ...prev.business,
        [field]: value
      }
    }));
  }, []);

  const handleDateChange = (event: any, selectedDate?: Date, type?: 'date' | 'dueDate' | 'estimateExpiry' | 'paymentDate') => {
    setShowDatePicker(null);
    if (selectedDate && type) {
      const dateString = selectedDate.toISOString().split('T')[0];
      handleInputChange(type, dateString);
    }
  };

  const pickImage = async (type: 'logo' | 'signature') => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Sorry, we need camera roll permissions to upload images.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: type === 'logo' ? [1, 1] : [4, 1],
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets[0].base64) {
        const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
        
        if (type === 'logo') {
          handleBusinessDetailChange('logo', base64Image);
        } else {
          setDocumentData(prev => ({ ...prev, customerSignature: base64Image }));
        }
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return '#FFA500';
      case 'sent': return '#2196F3';
      case 'paid': return '#4CAF50';
      case 'overdue': return '#F44336';
      case 'accepted': return '#4CAF50';
      case 'expired': return '#F44336';
      case 'refunded': return '#9C27B0';
      default: return '#666';
    }
  };

  const getStatusText = (status: string, documentType: string) => {
    if (documentType === 'estimate') {
      switch (status) {
        case 'draft': return 'DRAFT';
        case 'sent': return 'SENT';
        case 'accepted': return 'ACCEPTED';
        case 'expired': return 'EXPIRED';
        default: return status.toUpperCase();
      }
    }
    if (documentType === 'receipt') {
      switch (status) {
        case 'paid': return 'PAID';
        case 'refunded': return 'REFUNDED';
        default: return status.toUpperCase();
      }
    }
    return status.toUpperCase();
  };

  const getCurrencySymbol = () => {
    const currency = CURRENCIES.find(c => c.code === documentData.currency);
    return currency?.symbol || '$';
  };

  const validateDocument = (): boolean => {
    if (!documentData.to.trim()) {
      Alert.alert('Validation Error', 'Please enter client information.');
      return false;
    }

    if (documentData.items.some(item => !item.description.trim())) {
      Alert.alert('Validation Error', 'Please fill in all item descriptions.');
      return false;
    }

    if (documentData.items.some(item => parseFloat(item.amount) <= 0)) {
      Alert.alert('Validation Error', 'All items must have a positive amount.');
      return false;
    }

    return true;
  };

  const generateHTML = () => {
    const subtotal = documentData.items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    const taxableAmount = documentData.items.reduce((sum, item) => 
      sum + (item.taxIncluded ? 0 : (parseFloat(item.amount) || 0)), 0);
    const taxAmount = taxableAmount * (parseFloat(documentData.tax) / 100);
    const discountAmount = subtotal * (parseFloat(documentData.discount) / 100);
    const shippingAmount = parseFloat(documentData.shipping) || 0;
    const total = subtotal + taxAmount - discountAmount + shippingAmount;

    const documentTitle = documentData.documentType === 'invoice' ? 'INVOICE' : 
                         documentData.documentType === 'estimate' ? 'ESTIMATE' : 'RECEIPT';
    const documentNumber = documentData.documentType === 'receipt' ? documentData.receiptNumber : documentData.number;

    const templateStyles = {
      classic: `
        body { font-family: 'Times New Roman', serif; margin: 40px; color: #333; background: #fff; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 3px double #333; padding-bottom: 20px; }
        .document-details { background: #f9f9f9; padding: 20px; border-radius: 8px; margin-bottom: 30px; }
      `,
      modern: `
        body { font-family: 'Segoe UI', Arial, sans-serif; margin: 40px; color: #2c3e50; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); background-attachment: fixed; }
        .container { background: white; border-radius: 12px; padding: 40px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 40px; padding-bottom: 30px; border-bottom: 2px solid #ecf0f1; }
      `,
      minimal: `
        body { font-family: 'Helvetica Neue', Arial, sans-serif; margin: 40px; color: #333; background: #fff; }
        .header { text-align: center; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 1px solid #eee; }
        .items-table { border: none; }
        .items-table th, .items-table td { border: none; border-bottom: 1px solid #eee; }
      `,
      receipt: `
        body { font-family: 'Courier New', monospace; margin: 20px; color: #000; background: #fff; }
        .container { max-width: 400px; margin: 0 auto; border: 2px dashed #ccc; padding: 20px; }
        .header { text-align: center; margin-bottom: 20px; border-bottom: 1px dashed #000; padding-bottom: 10px; }
        .business-info { text-align: center; margin-bottom: 15px; }
        .receipt-details { text-align: center; margin-bottom: 20px; }
        .items-table { width: 100%; border-collapse: collapse; }
        .items-table th, .items-table td { border-bottom: 1px dashed #ccc; padding: 5px; text-align: left; }
        .thank-you { text-align: center; margin-top: 20px; font-weight: bold; }
      `
    };

    const businessAddress = `${documentData.business.address}, ${documentData.business.city}, ${documentData.business.state} ${documentData.business.zipCode}`;
    const businessContact = `${documentData.business.phone} | ${documentData.business.email}${documentData.business.website ? ` | ${documentData.business.website}` : ''}`;

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${documentTitle} ${documentNumber}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { ${templateStyles[documentData.template]} }
          .container { max-width: 800px; margin: 0 auto; }
          .company-info { margin-bottom: 30px; }
          .document-details { display: flex; justify-content: space-between; margin-bottom: 30px; }
          .items-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          .items-table th, .items-table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
          .items-table th { background-color: #f5f5f5; font-weight: bold; }
          .totals { float: right; width: 300px; background: #f8f9fa; padding: 20px; border-radius: 8px; }
          .total-row { display: flex; justify-content: space-between; margin-bottom: 10px; }
          .grand-total { font-size: 18px; font-weight: bold; border-top: 2px solid #333; padding-top: 10px; color: #2c3e50; }
          .notes-section { margin-top: 50px; padding: 20px; background: #f8f9fa; border-radius: 8px; }
          .status-badge { display: inline-block; padding: 8px 16px; border-radius: 20px; color: white; font-weight: bold; font-size: 12px; }
          .payment-methods { margin-top: 20px; }
          .tax-note { font-size: 12px; color: #666; margin-top: 5px; }
          .footer { margin-top: 50px; text-align: center; color: #7f8c8d; font-size: 12px; }
          .estimate-info { background: #e8f4fd; padding: 15px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #2196F3; }
          .deposit-info { background: #fff8e1; padding: 10px; border-radius: 6px; margin-top: 10px; }
          .receipt-info { background: #e8f5e8; padding: 15px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #4CAF50; }
          .business-logo { max-width: 150px; max-height: 80px; margin-bottom: 10px; }
          .signature-section { margin-top: 30px; padding-top: 20px; border-top: 1px dashed #ccc; }
          .signature-image { max-width: 200px; max-height: 80px; border-bottom: 1px solid #000; }
          
          @media (max-width: 768px) {
            body { margin: 20px; }
            .container { padding: 20px; }
            .document-details { flex-direction: column; }
            .totals { float: none; width: 100%; margin-top: 20px; }
            .items-table { font-size: 14px; }
            .items-table th, .items-table td { padding: 8px; }
          }
          
          @media (max-width: 480px) {
            body { margin: 10px; }
            .container { padding: 15px; }
            .items-table { font-size: 12px; }
            .items-table th, .items-table td { padding: 6px; }
          }
        </style>
      </head>
      <body>
        <div class="container">
          ${documentData.documentType === 'receipt' ? `
            <div class="business-info">
              ${documentData.business.logo ? `<img src="${documentData.business.logo}" class="business-logo" />` : ''}
              <h2>${documentData.business.name}</h2>
              <p>${businessAddress}</p>
              <p>${businessContact}</p>
              ${documentData.business.taxId ? `<p>Tax ID: ${documentData.business.taxId}</p>` : ''}
            </div>
          ` : ''}

          <div class="header">
            <h1 style="color: #2c3e50; margin-bottom: 10px;">${documentTitle}</h1>
            <div class="status-badge" style="background-color: ${getStatusColor(documentData.status)}">
              ${getStatusText(documentData.status, documentData.documentType)}
            </div>
          </div>

          ${documentData.documentType === 'estimate' ? `
            <div class="estimate-info">
              <h3 style="color: #1976d2; margin-bottom: 10px;">Estimate Details</h3>
              <p><strong>Valid Until:</strong> ${documentData.estimateExpiry}</p>
            </div>
          ` : ''}

          ${documentData.documentType === 'receipt' ? `
            <div class="receipt-info">
              <div class="receipt-details">
                <p><strong>Receipt #:</strong> ${documentData.receiptNumber}</p>
                <p><strong>Date:</strong> ${documentData.paymentDate}</p>
                <p><strong>Payment Method:</strong> ${documentData.paymentMethod}</p>
                <p><strong>Amount Paid:</strong> ${getCurrencySymbol()}${documentData.total}</p>
              </div>
            </div>
          ` : ''}

          <div class="document-details">
            <div class="company-info">
              <h3 style="color: #34495e; margin-bottom: 10px;">From:</h3>
              ${documentData.documentType === 'receipt' ? `
                <p><strong>${documentData.business.name}</strong></p>
                <p>${businessAddress}</p>
                <p>${businessContact}</p>
              ` : `
                <pre style="font-family: inherit; margin: 0;">${documentData.from}</pre>
              `}
            </div>
            <div>
              ${documentData.documentType !== 'receipt' ? `
                <p><strong>${documentData.documentType === 'invoice' ? 'Invoice' : 'Estimate'} #:</strong> ${documentData.number}</p>
                <p><strong>Date:</strong> ${documentData.date}</p>
                ${documentData.documentType === 'invoice' ? `
                  <p><strong>Due Date:</strong> ${documentData.dueDate}</p>
                ` : `
                  <p><strong>Expiry Date:</strong> ${documentData.estimateExpiry}</p>
                `}
              ` : ''}
              <p><strong>Currency:</strong> ${documentData.currency}</p>
            </div>
          </div>

          <div class="company-info">
            <h3 style="color: #34495e; margin-bottom: 10px;">${documentData.documentType === 'receipt' ? 'Customer' : 'Bill To'}:</h3>
            <pre style="font-family: inherit; margin: 0;">${documentData.to}</pre>
          </div>

          <table class="items-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Quantity</th>
                <th>Rate</th>
                <th>Tax</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${documentData.items.map(item => `
                <tr>
                  <td>${item.description}</td>
                  <td>${item.quantity}</td>
                  <td>${getCurrencySymbol()}${parseFloat(item.rate).toFixed(2)}</td>
                  <td>${item.taxIncluded ? 'Incl.' : 'Excl.'}</td>
                  <td>${getCurrencySymbol()}${parseFloat(item.amount).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="totals">
            <div class="total-row">
              <span>Subtotal:</span>
              <span>${getCurrencySymbol()}${subtotal.toFixed(2)}</span>
            </div>
            <div class="total-row">
              <span>Tax (${documentData.tax}%):</span>
              <span>${getCurrencySymbol()}${taxAmount.toFixed(2)}</span>
            </div>
            <div class="total-row">
              <span>Discount (${documentData.discount}%):</span>
              <span>-${getCurrencySymbol()}${discountAmount.toFixed(2)}</span>
            </div>
            <div class="total-row">
              <span>Shipping:</span>
              <span>${getCurrencySymbol()}${shippingAmount.toFixed(2)}</span>
            </div>
            <div class="total-row grand-total">
              <span>${documentData.documentType === 'receipt' ? 'Amount Paid:' : 'Total:'}</span>
              <span>${getCurrencySymbol()}${total.toFixed(2)}</span>
            </div>
          </div>

          <div style="clear: both;"></div>

          ${documentData.documentType === 'receipt' && documentData.customerSignature ? `
            <div class="signature-section">
              <p><strong>Customer Signature:</strong></p>
              <img src="${documentData.customerSignature}" class="signature-image" />
            </div>
          ` : ''}

          ${documentData.paymentMethods.length > 0 && documentData.documentType !== 'receipt' ? `
            <div class="payment-methods">
              <h3>Payment Methods:</h3>
              <p>${documentData.paymentMethods.join(', ')}</p>
            </div>
          ` : ''}

          <div class="notes-section">
            <div style="margin-bottom: 20px;">
              <h3>Notes:</h3>
              <p>${documentData.notes}</p>
            </div>
            ${documentData.documentType !== 'receipt' ? `
              <div>
                <h3>Terms & Conditions:</h3>
                <p>${documentData.terms}</p>
                ${documentData.documentType === 'invoice' && parseFloat(documentData.lateFee) > 0 ? `
                  <p class="tax-note">Late payment fee: ${documentData.lateFee}% per month</p>
                ` : ''}
                ${documentData.documentType === 'estimate' ? `
                  <p class="tax-note">This estimate is valid until ${documentData.estimateExpiry}</p>
                ` : ''}
              </div>
            ` : `
              <div class="thank-you">
                <p>Thank you for your business!</p>
                <p>${documentData.business.name}</p>
              </div>
            `}
          </div>

          <div class="footer">
            <p>Generated by Roy Document Generator • ${new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  const generatePDF = async (): Promise<string | null> => {
    if (!validateDocument()) return null;

    setIsGeneratingPDF(true);
    try {
      const html = generateHTML();
      const { uri } = await Print.printToFileAsync({ 
        html,
        base64: false
      });
      return uri;
    } catch (error) {
      console.error('Error generating PDF:', error);
      Alert.alert('Error', 'Failed to generate PDF');
      return null;
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const shareDocument = async () => {
    if (!validateDocument()) return;

    try {
      const pdfUri = await generatePDF();
      if (!pdfUri) return;

      if (Platform.OS === 'ios' || Platform.OS === 'android') {
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(pdfUri, {
            mimeType: 'application/pdf',
            dialogTitle: `Share ${documentData.documentType === 'invoice' ? 'Invoice' : documentData.documentType === 'estimate' ? 'Estimate' : 'Receipt'} ${documentData.documentType === 'receipt' ? documentData.receiptNumber : documentData.number}`,
          });
        } else {
          Alert.alert('Sharing not available', 'Sharing is not available on this device.');
        }
      } else {
        Alert.alert(`${documentData.documentType === 'invoice' ? 'Invoice' : documentData.documentType === 'estimate' ? 'Estimate' : 'Receipt'} Generated`, `${documentData.documentType === 'invoice' ? 'Invoice' : documentData.documentType === 'estimate' ? 'Estimate' : 'Receipt'} has been created successfully!`);
      }

      if (documentData.documentType !== 'receipt') {
        setDocumentData(prev => ({ ...prev, status: 'sent' }));
      }

    } catch (error) {
      console.error('Error sharing document:', error);
      Alert.alert('Error', `Failed to share ${documentData.documentType === 'invoice' ? 'invoice' : documentData.documentType === 'estimate' ? 'estimate' : 'receipt'}.`);
    }
  };

  const previewPDF = async () => {
    if (!validateDocument()) return;
    
    const pdfUri = await generatePDF();
    if (pdfUri) {
      setShowPdfPreview(true);
    }
  };

  const downloadPDF = async () => {
    if (!validateDocument()) return;
    
    const pdfUri = await generatePDF();
    if (pdfUri && Platform.OS !== 'web') {
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(pdfUri);
      }
    } else {
      Alert.alert('Download', 'PDF downloaded successfully!');
    }
  };

  const saveDocument = () => {
    if (!validateDocument()) return;

    const newSavedDocument: SavedDocument = {
      ...documentData,
      id: generateId(),
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString()
    };

    setSavedDocuments(prev => [newSavedDocument, ...prev]);
    Alert.alert('Success', `${documentData.documentType === 'invoice' ? 'Invoice' : documentData.documentType === 'estimate' ? 'Estimate' : 'Receipt'} saved successfully!`);
  };

  const loadDocument = (document: SavedDocument) => {
    setDocumentData(document);
    setShowHistory(false);
    Alert.alert('Loaded', `${document.documentType === 'invoice' ? 'Invoice' : document.documentType === 'estimate' ? 'Estimate' : 'Receipt'} ${document.documentType === 'receipt' ? document.receiptNumber : document.number} loaded successfully!`);
  };

  const clearDocument = () => {
    Alert.alert(
      'Clear Document',
      'Are you sure you want to clear all data?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            setDocumentData(prev => ({
              ...prev,
              to: '',
              number: `${prev.documentType === 'invoice' ? 'INV' : prev.documentType === 'estimate' ? 'EST' : 'RCP'}-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
              date: new Date().toISOString().split('T')[0],
              dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              items: [
                { id: generateId(), description: '', quantity: '1', rate: '0.00', amount: '0.00', taxIncluded: false }
              ],
              tax: '10',
              discount: '0',
              shipping: '0',
              total: '0.00',
              notes: '',
              terms: '',
              status: prev.documentType === 'receipt' ? 'paid' : 'draft',
              paymentMethods: ['Bank Transfer'],
              estimateExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              paymentDate: new Date().toISOString().split('T')[0],
              receiptNumber: `RCP-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
              customerSignature: undefined
            }));
          }
        }
      ]
    );
  };

  const togglePaymentMethod = (method: string) => {
    const currentMethods = [...documentData.paymentMethods];
    const index = currentMethods.indexOf(method);
    
    if (index > -1) {
      currentMethods.splice(index, 1);
    } else {
      currentMethods.push(method);
    }
    
    handleInputChange('paymentMethods', currentMethods);
  };

  const convertToInvoice = () => {
    Alert.alert(
      'Convert to Invoice',
      'Would you like to convert this estimate to an invoice?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Convert',
          onPress: () => {
            setDocumentData(prev => ({
              ...prev,
              documentType: 'invoice',
              number: `INV-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
              status: 'draft'
            }));
            Alert.alert('Success', 'Estimate converted to invoice successfully!');
          }
        }
      ]
    );
  };

  const markAsPaid = () => {
    Alert.alert(
      'Mark as Paid',
      'Would you like to mark this invoice as paid and create a receipt?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Mark as Paid',
          onPress: () => {
            setDocumentData(prev => ({
              ...prev,
              status: 'paid',
              paymentDate: new Date().toISOString().split('T')[0]
            }));
            Alert.alert('Success', 'Invoice marked as paid!');
          }
        },
        {
          text: 'Create Receipt',
          onPress: () => {
            setDocumentData(prev => ({
              ...prev,
              documentType: 'receipt',
              status: 'paid',
              receiptNumber: `RCP-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
              paymentDate: new Date().toISOString().split('T')[0]
            }));
            Alert.alert('Success', 'Receipt created successfully!');
          }
        }
      ]
    );
  };

  const renderLineItems = () => {
    const useHorizontalScroll = width < 600;
    
    if (useHorizontalScroll) {
      return (
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={true}
          style={styles.horizontalScroll}
        >
          <View>
            {/* Header */}
            <View style={[
              styles.itemsHeader, 
              { width: isSmallScreen ? 600 : 700 }
            ]}>
              <Text style={[styles.itemsHeaderText, { width: 200 }]}>Description</Text>
              <Text style={[styles.itemsHeaderText, { width: 60 }]}>Qty</Text>
              <Text style={[styles.itemsHeaderText, { width: 80 }]}>Rate</Text>
              <Text style={[styles.itemsHeaderText, { width: 70 }]}>Tax</Text>
              <Text style={[styles.itemsHeaderText, { width: 80 }]}>Amount</Text>
              <Text style={[styles.itemsHeaderText, { width: 60 }]}>Action</Text>
            </View>
            
            {/* Items */}
            {documentData.items.map((item, index) => (
              <Animated.View 
                key={item.id}
                style={[
                  styles.lineItem,
                  { 
                    width: isSmallScreen ? 600 : 700,
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }]
                  }
                ]}
              >
                <TextInput
                  style={[styles.input, { width: 200, marginRight: 8 }]}
                  placeholder="Item description *"
                  value={item.description}
                  onChangeText={(text) => updateLineItem(item.id, 'description', text)}
                />
                <TextInput
                  style={[styles.input, { width: 60, marginRight: 8, textAlign: 'center' }]}
                  placeholder="Qty"
                  value={item.quantity}
                  keyboardType="numeric"
                  onChangeText={(text) => updateLineItem(item.id, 'quantity', text)}
                />
                <TextInput
                  style={[styles.input, { width: 80, marginRight: 8, textAlign: 'center' }]}
                  placeholder="Rate"
                  value={item.rate}
                  keyboardType="numeric"
                  onChangeText={(text) => updateLineItem(item.id, 'rate', text)}
                />
                <TouchableOpacity
                  style={[
                    styles.taxToggle, 
                    { width: 70, marginRight: 8 },
                    item.taxIncluded && styles.taxToggleActive
                  ]}
                  onPress={() => updateLineItem(item.id, 'taxIncluded', !item.taxIncluded)}
                >
                  <Text style={[
                    styles.taxToggleText,
                    item.taxIncluded && styles.taxToggleTextActive
                  ]}>
                    {item.taxIncluded ? 'Incl.' : 'Excl.'}
                  </Text>
                </TouchableOpacity>
                <Text style={[styles.itemAmount, { width: 80, marginRight: 8, textAlign: 'center' }]}>
                  {getCurrencySymbol()}{item.amount}
                </Text>
                <TouchableOpacity 
                  style={[styles.removeButton, { width: 40 }]}
                  onPress={() => removeLineItem(item.id)}
                >
                  <Ionicons name="trash-outline" size={16} color="white" />
                </TouchableOpacity>
              </Animated.View>
            ))}
          </View>
        </ScrollView>
      );
    }

    // Normal layout for larger screens
    return documentData.items.map((item, index) => (
      <Animated.View 
        key={item.id}
        style={[
          styles.lineItem,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <TextInput
          style={[styles.input, styles.itemDescription]}
          placeholder="Item description *"
          value={item.description}
          onChangeText={(text) => updateLineItem(item.id, 'description', text)}
        />
        <TextInput
          style={[styles.input, styles.itemQuantity]}
          placeholder="Qty"
          value={item.quantity}
          keyboardType="numeric"
          onChangeText={(text) => updateLineItem(item.id, 'quantity', text)}
        />
        <TextInput
          style={[styles.input, styles.itemRate]}
          placeholder="Rate"
          value={item.rate}
          keyboardType="numeric"
          onChangeText={(text) => updateLineItem(item.id, 'rate', text)}
        />
        <TouchableOpacity
          style={[styles.taxToggle, item.taxIncluded && styles.taxToggleActive]}
          onPress={() => updateLineItem(item.id, 'taxIncluded', !item.taxIncluded)}
        >
          <Text style={[
            styles.taxToggleText,
            item.taxIncluded && styles.taxToggleTextActive
          ]}>
            {item.taxIncluded ? 'Tax Incl.' : 'Tax Excl.'}
          </Text>
        </TouchableOpacity>
        <Text style={styles.itemAmount}>
          {getCurrencySymbol()}{item.amount}
        </Text>
        <TouchableOpacity 
          style={styles.removeButton}
          onPress={() => removeLineItem(item.id)}
        >
          <Ionicons name="trash-outline" size={16} color="white" />
        </TouchableOpacity>
      </Animated.View>
    ));
  };

  const subtotal = documentData.items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  const taxableAmount = documentData.items.reduce((sum, item) => 
    sum + (item.taxIncluded ? 0 : (parseFloat(item.amount) || 0)), 0);
  const taxAmount = taxableAmount * (parseFloat(documentData.tax) / 100);
  const discountAmount = subtotal * (parseFloat(documentData.discount) / 100);

  return (
    <>
      <SignedIn>
        <KeyboardAvoidingView 
          style={styles.container} 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView 
            style={styles.scrollContainer}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={loadSavedDocuments}
                colors={['#3498db']}
              />
            }
            contentContainerStyle={styles.scrollContent}
          >
            {/* Enhanced Header */}
            <LinearGradient
              colors={['#3498db', '#2980b9']}
              style={[
                styles.headerGradient,
                { height: responsiveStyles.headerHeight }
              ]}
            >
              <View style={[
                styles.header,
                isSmallScreen && styles.headerSmall
              ]}>
                <View style={styles.headerLeft}>
                  {/* Hamburger Menu Button */}
                  <TouchableOpacity 
                    style={[
                      styles.menuButton,
                      { 
                        width: responsiveStyles.iconButtonSize,
                        height: responsiveStyles.iconButtonSize
                      }
                    ]}
                    onPress={() => setShowMenu(true)}
                  >
                    <Ionicons name="menu" size={isSmallScreen ? 20 : 24} color="white" />
                  </TouchableOpacity>
                  
                  <View style={styles.headerTextContainer}>
                    <Text style={[
                      styles.title,
                      { fontSize: responsiveStyles.titleFontSize }
                    ]}>
                      ROY DOCUMENT GENERATOR
                    </Text>
                    {!isSmallScreen && (
                      <Text style={[
                        styles.subtitle,
                        { fontSize: responsiveStyles.subtitleFontSize }
                      ]}>
                        Welcome, {user?.firstName || user?.emailAddresses[0]?.emailAddress}!
                      </Text>
                    )}
                  </View>
                </View>
                
                <View style={styles.headerActions}>
                  <TouchableOpacity 
                    style={[
                      styles.iconButton,
                      styles.businessButton,
                      { 
                        width: responsiveStyles.iconButtonSize,
                        height: responsiveStyles.iconButtonSize
                      }
                    ]}
                    onPress={() => setShowBusinessSetup(true)}
                  >
                    <Ionicons name="business-outline" size={isSmallScreen ? 18 : 20} color="white" />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[
                      styles.iconButton,
                      styles.historyButton,
                      { 
                        width: responsiveStyles.iconButtonSize,
                        height: responsiveStyles.iconButtonSize
                      }
                    ]}
                    onPress={() => setShowHistory(true)}
                  >
                    <Ionicons name="time-outline" size={isSmallScreen ? 18 : 20} color="white" />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[
                      styles.iconButton,
                      styles.templateButton,
                      { 
                        width: responsiveStyles.iconButtonSize,
                        height: responsiveStyles.iconButtonSize
                      }
                    ]}
                    onPress={() => setShowTemplates(true)}
                  >
                    <Ionicons name="grid-outline" size={isSmallScreen ? 18 : 20} color="white" />
                  </TouchableOpacity>
                </View>
              </View>
            </LinearGradient>

            {/* Main Hamburger Menu */}
            <HamburgerMenu 
              isVisible={showMenu}
              onClose={() => setShowMenu(false)}
              onSignOut={handleSignOut}
              onShowHistory={() => {
                setShowMenu(false);
                setShowHistory(true);
              }}
              onShowTemplates={() => {
                setShowMenu(false);
                setShowTemplates(true);
              }}
              onShowBusinessProfile={() => {
                setShowMenu(false);
                setShowBusinessSetup(true);
              }}
              onShowSettings={() => {
                setShowMenu(false);
                setShowSettings(true);
              }}
              onShowHelpSupport={() => {
                setShowMenu(false);
                setShowHelpSupport(true);
              }}
            />

            {/* History Screen */}
            <HistoryScreen 
              isVisible={showHistory}
              onClose={() => setShowHistory(false)}
              savedDocuments={savedDocuments}
              onLoadDocument={loadDocument}
              getStatusColor={getStatusColor}
              getStatusText={getStatusText}
              getCurrencySymbol={getCurrencySymbol}
            />

            {/* Templates Screen */}
            <TemplatesScreen 
              isVisible={showTemplates}
              onClose={() => setShowTemplates(false)}
              currentTemplate={documentData.template}
              onSelectTemplate={(template) => handleInputChange('template', template)}
              documentType={documentData.documentType}
            />

            {/* Business Profile Screen */}
            <BusinessProfileScreen 
              isVisible={showBusinessSetup}
              onClose={() => setShowBusinessSetup(false)}
              businessDetails={documentData.business}
              onBusinessDetailChange={handleBusinessDetailChange}
              pickImage={pickImage}
            />

            {/* Settings Screen */}
            <SettingsScreen 
              isVisible={showSettings}
              onClose={() => setShowSettings(false)}
            />

            {/* Help & Support Screen */}
            <HelpSupportScreen 
              isVisible={showHelpSupport}
              onClose={() => setShowHelpSupport(false)}
            />

            {/* Document Type Toggle */}
            <View style={[
              styles.documentTypeToggle,
              { marginBottom: responsiveStyles.sectionMargin }
            ]}>
              <TouchableOpacity 
                style={[
                  styles.docTypeButton,
                  documentData.documentType === 'invoice' && styles.docTypeButtonActive
                ]}
                onPress={() => handleInputChange('documentType', 'invoice')}
              >
                <Ionicons 
                  name="document-text-outline" 
                  size={isSmallScreen ? 16 : 18} 
                  color={documentData.documentType === 'invoice' ? 'white' : '#3498db'} 
                />
                <Text style={[
                  styles.docTypeText,
                  documentData.documentType === 'invoice' && styles.docTypeTextActive
                ]}>
                  Invoice
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.docTypeButton,
                  documentData.documentType === 'estimate' && styles.docTypeButtonActive
                ]}
                onPress={() => handleInputChange('documentType', 'estimate')}
              >
                <Ionicons 
                  name="calculator-outline" 
                  size={isSmallScreen ? 16 : 18} 
                  color={documentData.documentType === 'estimate' ? 'white' : '#e67e22'} 
                />
                <Text style={[
                  styles.docTypeText,
                  documentData.documentType === 'estimate' && styles.docTypeTextActive
                ]}>
                  Estimate
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[
                  styles.docTypeButton,
                  documentData.documentType === 'receipt' && styles.docTypeButtonActive
                ]}
                onPress={() => handleInputChange('documentType', 'receipt')}
              >
                <Ionicons 
                  name="receipt-outline" 
                  size={isSmallScreen ? 16 : 18} 
                  color={documentData.documentType === 'receipt' ? 'white' : '#27ae60'} 
                />
                <Text style={[
                  styles.docTypeText,
                  documentData.documentType === 'receipt' && styles.docTypeTextActive
                ]}>
                  Receipt
                </Text>
              </TouchableOpacity>
            </View>

            {/* Quick Actions Bar */}
            <View style={[
              styles.quickActions,
              isSmallScreen && styles.quickActionsSmall
            ]}>
              <TouchableOpacity 
                style={[
                  styles.quickAction,
                  styles.editToggle,
                  { 
                    height: responsiveStyles.quickActionHeight,
                    paddingHorizontal: isSmallScreen ? 8 : 12
                  }
                ]}
                onPress={() => setIsEditing(!isEditing)}
              >
                <Ionicons 
                  name={isEditing ? "eye-outline" : "create-outline"} 
                  size={isSmallScreen ? 14 : 16} 
                  color="#3498db" 
                />
                <Text style={[
                  styles.quickActionText,
                  isSmallScreen && styles.quickActionTextSmall
                ]}>
                  {isEditing ? 'Preview' : 'Edit'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.quickAction,
                  styles.saveButton,
                  { 
                    height: responsiveStyles.quickActionHeight,
                    paddingHorizontal: isSmallScreen ? 8 : 12
                  }
                ]}
                onPress={saveDocument}
              >
                <Ionicons name="save-outline" size={isSmallScreen ? 14 : 16} color="#27ae60" />
                <Text style={[
                  styles.quickActionText,
                  isSmallScreen && styles.quickActionTextSmall
                ]}>
                  Save
                </Text>
              </TouchableOpacity>
              
              {documentData.documentType === 'estimate' && (
                <TouchableOpacity 
                  style={[
                    styles.quickAction,
                    styles.convertButton,
                    { 
                      height: responsiveStyles.quickActionHeight,
                      paddingHorizontal: isSmallScreen ? 8 : 12
                    }
                  ]}
                  onPress={convertToInvoice}
                >
                  <Ionicons name="repeat-outline" size={isSmallScreen ? 14 : 16} color="#9b59b6" />
                  <Text style={[
                    styles.quickActionText,
                    isSmallScreen && styles.quickActionTextSmall
                  ]}>
                    Convert
                  </Text>
                </TouchableOpacity>
              )}

              {documentData.documentType === 'invoice' && documentData.status !== 'paid' && (
                <TouchableOpacity 
                  style={[
                    styles.quickAction,
                    styles.paidButton,
                    { 
                      height: responsiveStyles.quickActionHeight,
                      paddingHorizontal: isSmallScreen ? 8 : 12
                    }
                  ]}
                  onPress={markAsPaid}
                >
                  <Ionicons name="checkmark-circle-outline" size={isSmallScreen ? 14 : 16} color="#27ae60" />
                  <Text style={[
                    styles.quickActionText,
                    isSmallScreen && styles.quickActionTextSmall
                  ]}>
                    Mark Paid
                  </Text>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity 
                style={[
                  styles.quickAction,
                  styles.clearButton,
                  { 
                    height: responsiveStyles.quickActionHeight,
                    paddingHorizontal: isSmallScreen ? 8 : 12
                  }
                ]}
                onPress={clearDocument}
              >
                <Ionicons name="trash-outline" size={isSmallScreen ? 14 : 16} color="#e74c3c" />
                <Text style={[
                  styles.quickActionText,
                  isSmallScreen && styles.quickActionTextSmall
                  ]}>
                  Clear
                </Text>
              </TouchableOpacity>
            </View>

            {/* Status Bar */}
            <View style={[
              styles.statusBar,
              { marginBottom: responsiveStyles.sectionMargin }
            ]}>
              <View style={styles.statusInfo}>
                <Text style={[
                  styles.statusLabel,
                  { fontSize: responsiveStyles.labelFontSize }
                ]}>
                  Status:
                </Text>
                <View style={[
                  styles.statusBadge, 
                  { backgroundColor: getStatusColor(documentData.status) }
                ]}>
                  <Text style={styles.statusText}>
                    {getStatusText(documentData.status, documentData.documentType)}
                  </Text>
                </View>
              </View>
              <View style={styles.documentInfo}>
                <Text style={[
                  styles.documentNumber,
                  { fontSize: responsiveStyles.labelFontSize }
                ]}>
                  #{documentData.documentType === 'receipt' ? documentData.receiptNumber : documentData.number}
                </Text>
                <Text style={[
                  styles.documentDate,
                  { fontSize: responsiveStyles.labelFontSize - 2 }
                ]}>
                  {documentData.documentType === 'receipt' ? documentData.paymentDate : documentData.date}
                </Text>
              </View>
            </View>

            {/* Receipt-specific fields */}
            {documentData.documentType === 'receipt' && (
              <Animated.View 
                style={[
                  styles.card,
                  { 
                    opacity: fadeAnim,
                    transform: [{ scale: scaleAnim }],
                    padding: responsiveStyles.cardPadding,
                    marginBottom: responsiveStyles.sectionMargin
                  }
                ]}
              >
                <View style={styles.detailsSection}>
                  <View style={styles.sectionHeader}>
                    <Ionicons name="card-outline" size={isSmallScreen ? 16 : 18} color="#27ae60" />
                    <Text style={[
                      styles.sectionTitle,
                      { fontSize: responsiveStyles.sectionTitleFontSize }
                    ]}>
                      Receipt Details
                    </Text>
                  </View>
                  
                  <View style={[
                    styles.detailRow,
                    (isSmallScreen || isLandscape) && styles.detailRowColumn
                  ]}>
                    <View style={[
                      styles.detailItem,
                      { marginBottom: (isSmallScreen || isLandscape) ? responsiveStyles.itemSpacing : 0 }
                    ]}>
                      <Text style={[
                        styles.label,
                        { fontSize: responsiveStyles.labelFontSize }
                      ]}>
                        Payment Date
                      </Text>
                      <TouchableOpacity 
                        style={[
                          styles.dateInput,
                          { height: responsiveStyles.inputHeight }
                        ]}
                        onPress={() => setShowDatePicker('paymentDate')}
                      >
                        <Ionicons name="calendar-outline" size={isSmallScreen ? 14 : 16} color="#666" />
                        <Text style={[
                          styles.dateText,
                          { fontSize: responsiveStyles.inputFontSize }
                        ]}>
                          {documentData.paymentDate}
                        </Text>
                      </TouchableOpacity>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={[
                        styles.label,
                        { fontSize: responsiveStyles.labelFontSize }
                      ]}>
                        Payment Method
                      </Text>
                      <View style={styles.pickerContainer}>
                        <Picker
                          selectedValue={documentData.paymentMethod}
                          style={[
                            styles.picker,
                            { height: responsiveStyles.inputHeight }
                          ]}
                          onValueChange={(value) => handleInputChange('paymentMethod', value)}
                        >
                          {RECEIPT_PAYMENT_METHODS.map(method => (
                            <Picker.Item 
                              key={method} 
                              label={method} 
                              value={method} 
                            />
                          ))}
                        </Picker>
                      </View>
                    </View>
                  </View>

                  {/* Signature Upload */}
                  <View style={styles.signatureSection}>
                    <Text style={[
                      styles.label,
                      { fontSize: responsiveStyles.labelFontSize }
                    ]}>
                      Customer Signature
                    </Text>
                    <TouchableOpacity 
                      style={styles.signatureUpload}
                      onPress={() => pickImage('signature')}
                    >
                      {documentData.customerSignature ? (
                        <Image 
                          source={{ uri: documentData.customerSignature }} 
                          style={styles.signatureImage} 
                        />
                      ) : (
                        <View style={styles.signaturePlaceholder}>
                          <Ionicons name="pencil-outline" size={24} color="#666" />
                          <Text style={styles.signaturePlaceholderText}>Add Signature</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                    {documentData.customerSignature && (
                      <TouchableOpacity 
                        style={styles.removeSignatureButton}
                        onPress={() => setDocumentData(prev => ({ ...prev, customerSignature: undefined }))}
                      >
                        <Text style={styles.removeSignatureText}>Remove Signature</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </Animated.View>
            )}

            {/* From/To Section */}
            <Animated.View 
              style={[
                styles.card,
                { 
                  opacity: fadeAnim,
                  transform: [{ scale: scaleAnim }],
                  padding: responsiveStyles.cardPadding,
                  marginBottom: responsiveStyles.sectionMargin
                }
              ]}
            >
              <View style={[
                styles.addressSection,
                (isSmallScreen || isLandscape) && styles.addressSectionColumn
              ]}>
                <View style={[
                  styles.addressBox,
                  { marginBottom: (isSmallScreen || isLandscape) ? responsiveStyles.sectionMargin : 0 }
                ]}>
                  <View style={styles.sectionHeader}>
                    <Ionicons name="business-outline" size={isSmallScreen ? 16 : 18} color="#3498db" />
                    <Text style={[
                      styles.sectionTitle,
                      { fontSize: responsiveStyles.sectionTitleFontSize }
                    ]}>
                      From:
                    </Text>
                  </View>
                  {documentData.documentType === 'receipt' ? (
                    <View style={styles.businessInfoPreview}>
                      {documentData.business.logo && (
                        <Image 
                          source={{ uri: documentData.business.logo }} 
                          style={styles.businessLogoPreview} 
                        />
                      )}
                      <Text style={styles.businessName}>{documentData.business.name}</Text>
                      <Text style={styles.businessAddress}>
                        {documentData.business.address}, {documentData.business.city}, {documentData.business.state} {documentData.business.zipCode}
                      </Text>
                      <Text style={styles.businessContact}>
                        {documentData.business.phone} | {documentData.business.email}
                      </Text>
                      {documentData.business.taxId && (
                        <Text style={styles.businessTax}>Tax ID: {documentData.business.taxId}</Text>
                      )}
                    </View>
                  ) : (
                    <TextInput
                      style={[
                        styles.input, 
                        styles.textArea,
                        { 
                          fontSize: responsiveStyles.inputFontSize,
                          height: responsiveStyles.inputHeight * 2
                        }
                      ]}
                      multiline
                      numberOfLines={4}
                      value={documentData.from}
                      onChangeText={(text) => handleInputChange('from', text)}
                    />
                  )}
                </View>
                
                <View style={styles.addressBox}>
                  <View style={styles.sectionHeader}>
                    <Ionicons name="person-outline" size={isSmallScreen ? 16 : 18} color="#e74c3c" />
                    <Text style={[
                      styles.sectionTitle,
                      { fontSize: responsiveStyles.sectionTitleFontSize }
                    ]}>
                      {documentData.documentType === 'receipt' ? 'Customer:' : 'Bill To:'} *
                    </Text>
                  </View>
                  <TextInput
                    style={[
                      styles.input, 
                      styles.textArea,
                      { 
                        fontSize: responsiveStyles.inputFontSize,
                        height: responsiveStyles.inputHeight * 2
                      }
                    ]}
                    multiline
                    numberOfLines={4}
                    placeholder="Client information..."
                    value={documentData.to}
                    onChangeText={(text) => handleInputChange('to', text)}
                  />
                </View>
              </View>
            </Animated.View>

            {/* Document Details */}
            {documentData.documentType !== 'receipt' && (
              <Animated.View 
                style={[
                  styles.card,
                  { 
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }],
                    padding: responsiveStyles.cardPadding,
                    marginBottom: responsiveStyles.sectionMargin
                  }
                ]}
              >
                <View style={styles.detailsSection}>
                  <View style={styles.sectionHeader}>
                    <Ionicons name="document-text-outline" size={isSmallScreen ? 16 : 18} color="#3498db" />
                    <Text style={[
                      styles.sectionTitle,
                      { fontSize: responsiveStyles.sectionTitleFontSize }
                    ]}>
                      {documentData.documentType === 'invoice' ? 'Invoice' : 'Estimate'} Details
                    </Text>
                  </View>
                  
                  <View style={[
                    styles.detailRow,
                    (isSmallScreen || isLandscape) && styles.detailRowColumn
                  ]}>
                    <View style={[
                      styles.detailItem,
                      { marginBottom: (isSmallScreen || isLandscape) ? responsiveStyles.itemSpacing : 0 }
                    ]}>
                      <Text style={[
                        styles.label,
                        { fontSize: responsiveStyles.labelFontSize }
                      ]}>
                        {documentData.documentType === 'invoice' ? 'Invoice' : 'Estimate'} #
                      </Text>
                      <TextInput
                        style={[
                          styles.input,
                          { 
                            fontSize: responsiveStyles.inputFontSize,
                            height: responsiveStyles.inputHeight
                          }
                        ]}
                        value={documentData.number}
                        onChangeText={(text) => handleInputChange('number', text)}
                      />
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={[
                        styles.label,
                        { fontSize: responsiveStyles.labelFontSize }
                      ]}>
                        Currency
                      </Text>
                      <View style={styles.pickerContainer}>
                        <Picker
                          selectedValue={documentData.currency}
                          style={[
                            styles.picker,
                            { height: responsiveStyles.inputHeight }
                          ]}
                          onValueChange={(value) => handleInputChange('currency', value)}
                        >
                          {CURRENCIES.map(currency => (
                            <Picker.Item 
                              key={currency.code} 
                              label={`${currency.code} (${currency.symbol})`} 
                              value={currency.code} 
                            />
                          ))}
                        </Picker>
                      </View>
                    </View>
                  </View>
                  
                  <View style={[
                    styles.detailRow,
                    (isSmallScreen || isLandscape) && styles.detailRowColumn
                  ]}>
                    <View style={[
                      styles.detailItem,
                      { marginBottom: (isSmallScreen || isLandscape) ? responsiveStyles.itemSpacing : 0 }
                    ]}>
                      <Text style={[
                        styles.label,
                        { fontSize: responsiveStyles.labelFontSize }
                      ]}>
                        Date
                      </Text>
                      <TouchableOpacity 
                        style={[
                          styles.dateInput,
                          { height: responsiveStyles.inputHeight }
                        ]}
                        onPress={() => setShowDatePicker('date')}
                      >
                        <Ionicons name="calendar-outline" size={isSmallScreen ? 14 : 16} color="#666" />
                        <Text style={[
                          styles.dateText,
                          { fontSize: responsiveStyles.inputFontSize }
                        ]}>
                          {documentData.date}
                        </Text>
                      </TouchableOpacity>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={[
                        styles.label,
                        { fontSize: responsiveStyles.labelFontSize }
                      ]}>
                        {documentData.documentType === 'invoice' ? 'Due Date' : 'Expiry Date'}
                      </Text>
                      <TouchableOpacity 
                        style={[
                          styles.dateInput,
                          { height: responsiveStyles.inputHeight }
                        ]}
                        onPress={() => setShowDatePicker(documentData.documentType === 'invoice' ? 'dueDate' : 'estimateExpiry')}
                      >
                        <Ionicons name="calendar-outline" size={isSmallScreen ? 14 : 16} color="#666" />
                        <Text style={[
                          styles.dateText,
                          { fontSize: responsiveStyles.inputFontSize }
                        ]}>
                          {documentData.documentType === 'invoice' ? documentData.dueDate : documentData.estimateExpiry}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Payment Methods */}
                  <View style={styles.paymentMethodsSection}>
                    <Text style={[
                      styles.label,
                      { fontSize: responsiveStyles.labelFontSize }
                      ]}>
                      Payment Methods
                    </Text>
                    <View style={[
                      styles.paymentMethodsGrid,
                      isSmallScreen && styles.paymentMethodsGridSmall
                    ]}>
                      {PAYMENT_METHODS.map(method => (
                        <TouchableOpacity
                          key={method}
                          style={[
                            styles.paymentMethod,
                            isSmallScreen && styles.paymentMethodSmall,
                            documentData.paymentMethods.includes(method) && styles.paymentMethodSelected
                          ]}
                          onPress={() => togglePaymentMethod(method)}
                        >
                          <Text style={[
                            styles.paymentMethodText,
                            isSmallScreen && styles.paymentMethodTextSmall,
                            documentData.paymentMethods.includes(method) && styles.paymentMethodTextSelected
                          ]}>
                            {method}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                </View>
              </Animated.View>
            )}

            {showDatePicker && (
              <DateTimePicker
                value={new Date(
                  showDatePicker === 'date' 
                    ? documentData.date 
                    : showDatePicker === 'dueDate' 
                    ? documentData.dueDate 
                    : showDatePicker === 'estimateExpiry'
                    ? documentData.estimateExpiry
                    : documentData.paymentDate
                )}
                mode="date"
                display={isSmallScreen ? "compact" : "default"}
                onChange={(event, date) => handleDateChange(event, date, showDatePicker)}
              />
            )}

            {/* Line Items */}
            <Animated.View 
              style={[
                styles.card,
                { 
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                  padding: responsiveStyles.cardPadding,
                  marginBottom: responsiveStyles.sectionMargin
                }
              ]}
            >
              <View style={styles.itemsSection}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="list-outline" size={isSmallScreen ? 16 : 18} color="#3498db" />
                  <Text style={[
                    styles.sectionTitle,
                    { fontSize: responsiveStyles.sectionTitleFontSize }
                  ]}>
                    Items
                  </Text>
                </View>
                
                {renderLineItems()}
                
                <TouchableOpacity 
                  style={[
                    styles.addButton,
                    { padding: responsiveStyles.buttonPadding }
                  ]} 
                  onPress={addLineItem}
                >
                  <Ionicons name="add-circle-outline" size={isSmallScreen ? 18 : 20} color="white" />
                  <Text style={[
                    styles.addButtonText,
                    { fontSize: responsiveStyles.inputFontSize }
                  ]}>
                    Add Item
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>

            {/* Totals */}
            <Animated.View 
              style={[
                styles.card,
                { 
                  opacity: fadeAnim,
                  transform: [{ scale: scaleAnim }],
                  padding: responsiveStyles.cardPadding,
                  marginBottom: responsiveStyles.sectionMargin
                }
              ]}
            >
              <View style={styles.totalsSection}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="calculator-outline" size={isSmallScreen ? 16 : 18} color="#3498db" />
                  <Text style={[
                    styles.sectionTitle,
                    { fontSize: responsiveStyles.sectionTitleFontSize }
                  ]}>
                    Totals
                  </Text>
                </View>
                
                <View style={styles.totalRow}>
                  <Text style={[
                    styles.totalLabel,
                    { fontSize: responsiveStyles.inputFontSize }
                  ]}>
                    Subtotal:
                  </Text>
                  <Text style={[
                    styles.totalValue,
                    { fontSize: responsiveStyles.inputFontSize }
                  ]}>
                    {getCurrencySymbol()}{subtotal.toFixed(2)}
                  </Text>
                </View>
                
                <View style={styles.totalRow}>
                  <Text style={[
                    styles.totalLabel,
                    { fontSize: responsiveStyles.inputFontSize }
                  ]}>
                    Tax ({documentData.tax}%):
                  </Text>
                  <TextInput
                    style={[
                      styles.input, 
                      styles.taxInput,
                      { 
                        fontSize: responsiveStyles.inputFontSize,
                        height: responsiveStyles.inputHeight - 8
                      }
                    ]}
                    value={documentData.tax}
                    keyboardType="numeric"
                    onChangeText={(text) => handleInputChange('tax', text)}
                  />
                  <Text style={[
                    styles.calculatedAmount,
                    { fontSize: responsiveStyles.labelFontSize }
                  ]}>
                    {getCurrencySymbol()}{taxAmount.toFixed(2)}
                  </Text>
                </View>
                
                <View style={styles.totalRow}>
                  <Text style={[
                    styles.totalLabel,
                    { fontSize: responsiveStyles.inputFontSize }
                  ]}>
                    Discount (%):
                  </Text>
                  <TextInput
                    style={[
                      styles.input, 
                      styles.taxInput,
                      { 
                        fontSize: responsiveStyles.inputFontSize,
                        height: responsiveStyles.inputHeight - 8
                      }
                    ]}
                    value={documentData.discount}
                    keyboardType="numeric"
                    onChangeText={(text) => handleInputChange('discount', text)}
                  />
                  <Text style={[
                    styles.calculatedAmount,
                    { fontSize: responsiveStyles.labelFontSize }
                  ]}>
                    -{getCurrencySymbol()}{discountAmount.toFixed(2)}
                  </Text>
                </View>
                
                <View style={styles.totalRow}>
                  <Text style={[
                    styles.totalLabel,
                    { fontSize: responsiveStyles.inputFontSize }
                  ]}>
                    Shipping:
                  </Text>
                  <TextInput
                    style={[
                      styles.input, 
                      styles.taxInput,
                      { 
                        fontSize: responsiveStyles.inputFontSize,
                        height: responsiveStyles.inputHeight - 8
                      }
                    ]}
                    value={documentData.shipping}
                    keyboardType="numeric"
                    onChangeText={(text) => handleInputChange('shipping', text)}
                  />
                  <Text style={[
                    styles.calculatedAmount,
                    { fontSize: responsiveStyles.labelFontSize }
                  ]}>
                    {getCurrencySymbol()}{parseFloat(documentData.shipping || '0').toFixed(2)}
                  </Text>
                </View>

                {documentData.documentType === 'invoice' && (
                  <View style={styles.totalRow}>
                    <Text style={[
                      styles.totalLabel,
                      { fontSize: responsiveStyles.inputFontSize }
                    ]}>
                      Late Fee (% per month):
                    </Text>
                    <TextInput
                      style={[
                        styles.input, 
                        styles.taxInput,
                        { 
                          fontSize: responsiveStyles.inputFontSize,
                          height: responsiveStyles.inputHeight - 8
                        }
                      ]}
                      value={documentData.lateFee}
                      keyboardType="numeric"
                      onChangeText={(text) => handleInputChange('lateFee', text)}
                    />
                  </View>
                )}
                
                <View style={[styles.totalRow, styles.grandTotal]}>
                  <Text style={[
                    styles.grandTotalLabel,
                    { fontSize: responsiveStyles.sectionTitleFontSize }
                  ]}>
                    {documentData.documentType === 'receipt' ? 'Amount Paid:' : 'Total:'}
                  </Text>
                  <Text style={[
                    styles.grandTotalValue,
                    { fontSize: responsiveStyles.sectionTitleFontSize }
                  ]}>
                    {getCurrencySymbol()}{documentData.total}
                  </Text>
                </View>
              </View>
            </Animated.View>

            {/* Notes & Terms */}
            <Animated.View 
              style={[
                styles.card,
                { 
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                  padding: responsiveStyles.cardPadding,
                  marginBottom: responsiveStyles.sectionMargin
                }
              ]}
            >
              <View style={[
                styles.notesSection,
                (isSmallScreen || isLandscape) && styles.notesSectionColumn
              ]}>
                <View style={[
                  styles.notesBox,
                  { marginBottom: (isSmallScreen || isLandscape) ? responsiveStyles.sectionMargin : 0 }
                ]}>
                  <View style={styles.sectionHeader}>
                    <Ionicons name="document-text-outline" size={isSmallScreen ? 16 : 18} color="#3498db" />
                    <Text style={[
                      styles.sectionTitle,
                      { fontSize: responsiveStyles.sectionTitleFontSize }
                    ]}>
                      Notes
                    </Text>
                  </View>
                  <TextInput
                    style={[
                      styles.input, 
                      styles.textArea,
                      { 
                        fontSize: responsiveStyles.inputFontSize,
                        height: responsiveStyles.inputHeight * 1.5
                      }
                    ]}
                    multiline
                    numberOfLines={3}
                    placeholder="Additional notes..."
                    value={documentData.notes}
                    onChangeText={(text) => handleInputChange('notes', text)}
                  />
                </View>
                
                {documentData.documentType !== 'receipt' && (
                  <View style={styles.notesBox}>
                    <View style={styles.sectionHeader}>
                      <Ionicons name="alert-circle-outline" size={isSmallScreen ? 16 : 18} color="#3498db" />
                      <Text style={[
                        styles.sectionTitle,
                        { fontSize: responsiveStyles.sectionTitleFontSize }
                      ]}>
                        Terms & Conditions
                      </Text>
                    </View>
                    <TextInput
                      style={[
                        styles.input, 
                        styles.textArea,
                        { 
                          fontSize: responsiveStyles.inputFontSize,
                          height: responsiveStyles.inputHeight * 1.5
                        }
                      ]}
                      multiline
                      numberOfLines={3}
                      placeholder="Payment terms..."
                      value={documentData.terms}
                      onChangeText={(text) => handleInputChange('terms', text)}
                    />
                  </View>
                )}
              </View>
            </Animated.View>

            {/* Action Buttons */}
            <View style={[
              styles.actionButtons,
              (isSmallScreen || isLandscape) && styles.actionButtonsColumn
            ]}>
              <TouchableOpacity 
                style={[
                  styles.actionButtonLarge, 
                  styles.previewButton,
                  { 
                    padding: responsiveStyles.buttonPadding,
                    marginBottom: (isSmallScreen || isLandscape) ? responsiveStyles.itemSpacing : 0
                  }
                ]} 
                onPress={previewPDF}
                disabled={isGeneratingPDF}
              >
                {isGeneratingPDF ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <>
                    <Ionicons name="eye-outline" size={isSmallScreen ? 16 : 20} color="white" />
                    <Text style={[
                      styles.actionButtonLargeText,
                      { fontSize: responsiveStyles.inputFontSize }
                    ]}>
                      Preview PDF
                    </Text>
                  </>
                )}
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.actionButtonLarge, 
                  styles.shareButton,
                  { 
                    padding: responsiveStyles.buttonPadding,
                    marginBottom: (isSmallScreen || isLandscape) ? responsiveStyles.itemSpacing : 0
                  }
                ]} 
                onPress={shareDocument}
                disabled={isGeneratingPDF}
              >
                <Ionicons name="share-social-outline" size={isSmallScreen ? 16 : 20} color="white" />
                <Text style={[
                  styles.actionButtonLargeText,
                  { fontSize: responsiveStyles.inputFontSize }
                    ]}>
                  Share {documentData.documentType === 'invoice' ? 'Invoice' : documentData.documentType === 'estimate' ? 'Estimate' : 'Receipt'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.actionButtonLarge, 
                  styles.downloadButton,
                  { 
                    padding: responsiveStyles.buttonPadding 
                  }
                ]} 
                onPress={downloadPDF}
                disabled={isGeneratingPDF}
              >
                <Ionicons name="download-outline" size={isSmallScreen ? 16 : 20} color="white" />
                <Text style={[
                  styles.actionButtonLargeText,
                  { fontSize: responsiveStyles.inputFontSize }
                ]}>
                  Download PDF
                </Text>
              </TouchableOpacity>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={[
                styles.footerText,
                { fontSize: responsiveStyles.labelFontSize }
              ]}>
                Roy Document Generator v4.0 • {new Date().getFullYear()} • Welcome, {user?.firstName || user?.emailAddresses[0]?.emailAddress}
              </Text>
            </View>
          </ScrollView>

          {/* PDF Preview Modal */}
          <Modal
            visible={showPdfPreview}
            animationType="slide"
            presentationStyle={isLargeScreen ? "formSheet" : "pageSheet"}
          >
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <Text style={[
                  styles.modalTitle,
                  { fontSize: responsiveStyles.sectionTitleFontSize }
                ]}>
                  PDF Preview - {documentData.documentType === 'receipt' ? documentData.receiptNumber : documentData.number}
                </Text>
                <TouchableOpacity 
                  style={styles.closeButton}
                  onPress={() => setShowPdfPreview(false)}
                >
                  <Ionicons name="close" size={isSmallScreen ? 20 : 24} color="#666" />
                </TouchableOpacity>
              </View>
              
              <ScrollView style={styles.previewContainer}>
                <View style={[
                  styles.pdfPreview,
                  { padding: responsiveStyles.cardPadding }
                ]}>
                  <Text style={[
                    styles.previewTitle,
                    { fontSize: responsiveStyles.titleFontSize }
                  ]}>
                    {documentData.documentType === 'invoice' ? 'INVOICE' : 
                     documentData.documentType === 'estimate' ? 'ESTIMATE' : 'RECEIPT'} PREVIEW
                  </Text>
                  
                  <Text style={styles.previewNote}>
                    This is a simplified preview. The actual PDF will have the full template styling.
                  </Text>
                  
                  {documentData.documentType === 'receipt' && documentData.business.logo && (
                    <Image 
                      source={{ uri: documentData.business.logo }} 
                      style={styles.previewLogo} 
                    />
                  )}

                  <View style={styles.previewSection}>
                    <Text style={[
                      styles.sectionTitle,
                      { fontSize: responsiveStyles.sectionTitleFontSize }
                    ]}>
                      From:
                    </Text>
                    <Text style={[
                      styles.previewText,
                      { fontSize: responsiveStyles.inputFontSize }
                    ]}>
                      {documentData.documentType === 'receipt' ? documentData.business.name : documentData.from}
                    </Text>
                  </View>

                  <View style={styles.previewSection}>
                    <Text style={[
                      styles.sectionTitle,
                      { fontSize: responsiveStyles.sectionTitleFontSize }
                    ]}>
                      {documentData.documentType === 'receipt' ? 'Customer' : 'Bill To'}:
                    </Text>
                    <Text style={[
                      styles.previewText,
                      { fontSize: responsiveStyles.inputFontSize }
                    ]}>
                      {documentData.to}
                    </Text>
                  </View>

                  <View style={styles.previewSection}>
                    <Text style={[
                      styles.sectionTitle,
                      { fontSize: responsiveStyles.sectionTitleFontSize }
                    ]}>
                      {documentData.documentType === 'receipt' ? 'Amount Paid' : 'Total'}: {getCurrencySymbol()}{documentData.total}
                    </Text>
                  </View>

                  {documentData.documentType === 'receipt' && documentData.customerSignature && (
                    <View style={styles.previewSection}>
                      <Text style={[
                        styles.sectionTitle,
                        { fontSize: responsiveStyles.sectionTitleFontSize }
                      ]}>
                        Customer Signature:
                      </Text>
                      <Image 
                        source={{ uri: documentData.customerSignature }} 
                        style={styles.previewSignature} 
                      />
                    </View>
                  )}
                </View>
              </ScrollView>

              <View style={[
                styles.modalActions,
                isSmallScreen && styles.modalActionsColumn
              ]}>
                <TouchableOpacity 
                  style={[
                    styles.modalButton, 
                    styles.secondaryButton,
                    { 
                      padding: responsiveStyles.buttonPadding,
                      marginBottom: isSmallScreen ? responsiveStyles.itemSpacing : 0
                    }
                  ]} 
                  onPress={() => setShowPdfPreview(false)}
                >
                  <Text style={[
                    styles.modalButtonText,
                    { fontSize: responsiveStyles.inputFontSize }
                  ]}>
                    Close
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[
                    styles.modalButton, 
                    styles.primaryButton,
                    { padding: responsiveStyles.buttonPadding }
                  ]} 
                  onPress={downloadPDF}
                >
                  <Text style={[
                    styles.modalButtonText,
                    { fontSize: responsiveStyles.inputFontSize }
                  ]}>
                    Download PDF
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </KeyboardAvoidingView>
      </SignedIn>
      <LandingPage />
    </>
  );
}