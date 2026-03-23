// Phone Apps Configuration
// This file defines all available apps for the phone interface

export const phoneApps = [
  {
    id: 'phone',
    name: 'Phone',
    component: 'PhoneApp',
    icon: '/phone-apps-images/phone.webp', // FontAwesome icon name without 'fas fa-' prefix
    iconType: 'png', // 'fa' for FontAwesome, 'png' for PNG images
    color: '#34C759',
    position: 'dock',
    order: 1
  },
  {
    id: 'messages',
    name: 'Messages',
    component: 'MessagesApp',
    icon: '/phone-apps-images/messages.webp', // FontAwesome icon name without 'fas fa-' prefix
    iconType: 'png', // 'fa' for FontAwesome, 'png' for PNG images
    color: '#34C759',
    position: 'dock',
    order: 2
  },
  {
    id: 'camera',
    name: 'Camera',
    component: 'Camera',
    icon: '/phone-apps-images/camera.webp', // PNG image path
    iconType: 'png', // 'fa' for FontAwesome, 'png' for PNG images
    color: '#8E8E93',
    position: 'dock',
    order: 3
  },
  {
    id: 'contacts',
    name: 'Contacts',
    component: 'ContactsApp',
    icon: '/phone-apps-images/contacts.webp', // FontAwesome icon name without 'fas fa-' prefix
    iconType: 'png', // 'fa' for FontAwesome, 'png' for PNG images
    color: '#007AFF',
    position: 'dock',
    order: 4
  },
  {
    id: 'garage',
    name: 'Garage',
    component: 'Garage',
    icon: '/phone-apps-images/garage.webp', // FontAwesome icon name without 'fas fa-' prefix
    iconType: 'png', // 'fa' for FontAwesome, 'png' for PNG images
    color: '#5856D6',
    position: 'grid',
    order: 1
  },
  {
    id: 'gallery',
    name: 'Photos',
    component: 'Gallery',
    icon: '/phone-apps-images/photos.webp', // PNG image path
    iconType: 'png', // 'fa' for FontAwesome, 'png' for PNG images
    color: '#FF3B30',
    position: 'grid',
    order: 2
  },
  {
    id: 'maps',
    name: 'Maps',
    component: 'MapsApp',
    icon: '/phone-apps-images/maps.webp', // FontAwesome icon name without 'fas fa-' prefix
    iconType: 'png', // 'fa' for FontAwesome, 'png' for PNG images
    color: '#007AFF',
    position: 'grid',
    order: 4
  },
  {
    id: 'weather',
    name: 'Weather',
    component: 'WeatherApp',
    icon: '/phone-apps-images/weather.webp', // FontAwesome icon name without 'fas fa-' prefix
    iconType: 'png', // 'fa' for FontAwesome, 'png' for PNG images
    color: '#007AFF',
    position: 'grid',
    order: 5
  },
  {
    id: 'banking',
    name: 'Banking',
    component: 'BankingApp',
    icon: '/phone-apps-images/banking.webp', // FontAwesome icon name without 'fas fa-' prefix
    iconType: 'png', // 'fa' for FontAwesome, 'png' for PNG images
    color: '#FFCC00',
    position: 'grid',
    order: 6
  },
  {
    id: 'calculator',
    name: 'Calculator',
    component: 'CalculatorApp',
    icon: '/phone-apps-images/calculator.webp', // FontAwesome icon name without 'fas fa-' prefix
    iconType: 'png', // 'fa' for FontAwesome, 'png' for PNG images
    color: '#FF9500',
    position: 'grid',
    order: 7
  },
  {
    id: 'notes',
    name: 'Notes',
    component: 'NotesApp',
    icon: '/phone-apps-images/notes.webp', // FontAwesome icon name without 'fas fa-' prefix
    iconType: 'png', // 'fa' for FontAwesome, 'png' for PNG images
    color: '#FFCC00',
    position: 'grid',
    order: 8
  },
  {
    id: 'settings',
    name: 'Settings',
    component: 'SettingsApp',
    icon: '/phone-apps-images/settings.webp', // FontAwesome icon name without 'fas fa-' prefix
    iconType: 'png', // 'fa' for FontAwesome, 'png' for PNG images
    color: '#8E8E93',
    position: 'grid',
    order: 9
  },
  {
    id: 'marketplace',
    name: 'Piata',
    component: 'MarketplaceApp',
    icon: '/phone-apps-images/marketplace.webp', // PNG image path
    iconType: 'png', // 'fa' for FontAwesome, 'png' for PNG images
    color: '#FF9500',
    position: 'grid',
    order: 10
  },
  {
    id: 'fotogram',
    name: 'FotoGram',
    component: 'FotoGramApp',
    icon: '/phone-apps-images/fotogram.webp',
    iconType: 'png', // 'fa' for FontAwesome, 'png' for PNG images
    color: '#E1306C',
    position: 'grid',
    order: 11
  }
]

// Helper functions to get apps by position
export const getGridApps = () => phoneApps.filter(app => app.position === 'grid').sort((a, b) => a.order - b.order)
export const getDockApps = () => phoneApps.filter(app => app.position === 'dock').sort((a, b) => a.order - b.order)

// Get app by ID
export const getAppById = (id) => phoneApps.find(app => app.id === id)
