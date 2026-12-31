// Demonstration dataset. Replace with locally researched and verified heritage records.
export const places = [
  {
    id: 1, oldName: 'Demo: Old Bazaar Road', currentName: 'Demo: Heritage Market Street',
    city: 'Tirupati', category: 'Historic street', period: 'Name-history demo',
    address: 'Central Tirupati, Andhra Pradesh (illustrative location)',
    coords: [13.6288, 79.4192], distance: '0.8 km', hours: 'Not supplied',
    summary: 'A demonstration record showing how an earlier street name can be connected to a present-day name.',
    history: 'This is sample interface content, not a verified historical claim. Replace this text with information from municipal records, archives, heritage publications, or documented oral histories.',
    importance: 'Demonstrates how name history can help visitors connect archival references with current maps.',
    image: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=80',
    tags: ['street', 'market', 'demo']
  },
  {
    id: 2, oldName: 'Demo: Fort Gateway', currentName: 'Demo: Old Town Gate',
    city: 'Tirupati', category: 'Historic landmark', period: 'Illustrative record',
    address: 'Old-town area, Tirupati (illustrative location)',
    coords: [13.6350, 79.4150], distance: '1.4 km', hours: 'Not supplied',
    summary: 'An illustrative landmark entry for testing search, map markers, and detail pages.',
    history: 'Demonstration text only. The former and current names in this record are fictional examples created to demonstrate the HERITRACE prototype.',
    importance: 'A sample entry for explaining how heritage context and navigation can appear together.',
    image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80',
    tags: ['gate', 'fort', 'demo']
  },
  {
    id: 3, oldName: 'Demo: Temple Tank Lane', currentName: 'Demo: Lake View Road',
    city: 'Tirupati', category: 'Historic street', period: 'Illustrative record',
    address: 'Temple district, Tirupati (illustrative location)',
    coords: [13.6220, 79.4260], distance: '1.9 km', hours: 'Not supplied',
    summary: 'A sample old-to-new name connection with a clearly marked demonstration status.',
    history: 'This entry is not a claim about a real renaming event. Add verified dates, sources, and local-language variants before public deployment.',
    importance: 'Shows how visitors can search a remembered name and see a modern map destination.',
    image: 'https://images.unsplash.com/photo-1606293926075-69a00db82021?auto=format&fit=crop&w=1200&q=80',
    tags: ['temple', 'lane', 'demo']
  },
  {
    id: 4, oldName: 'Demo: Railway Approach', currentName: 'Demo: Station Link Road',
    city: 'Tirupati', category: 'Historic street', period: 'Illustrative record',
    address: 'Railway Colony vicinity, Tirupati (illustrative location)',
    coords: [13.6315, 79.4020], distance: '2.2 km', hours: 'Not supplied',
    summary: 'A placeholder record for demonstrating alternative names and search suggestions.',
    history: 'Fictional sample data. Confirm the exact street identity and official name with authoritative local sources.',
    importance: 'Illustrates how a visitor can distinguish similarly named roads.',
    image: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80',
    tags: ['railway', 'road', 'demo']
  }
]
export const tours = [
  { id: 1, name: 'Old Town Discovery Loop', places: [1, 2, 3], distance: '3.2 km', time: '45–60 min', level: 'Easy' },
  { id: 2, name: 'Streets & Stories Walk', places: [1, 4], distance: '2.6 km', time: '35–45 min', level: 'Easy' }
]