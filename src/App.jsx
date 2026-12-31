
import React, { useMemo, useState, useEffect } from 'react'
import { supabase } from './supabase'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import {
  Search, MapPin, Compass, ArrowRight, Menu, X, Clock3,
  Footprints, Landmark, History, Languages, Users, ShieldCheck,
  Headphones, QrCode, Download, ChevronRight, Navigation,
  Route, CheckCircle2, Filter
} from 'lucide-react'
import { places, tours } from './data'

const pin = new L.Icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
})

const navItems = [
  'Home',
  'Explore Heritage',
  'Interactive Map',
  'Name Converter',
  'Walking Tours',
  'Community',
  'About Project',
  'Admin Dashboard'
]

const statusLabel = 'DEMO DATA · VERIFY BEFORE PUBLIC USE'

function Header({ page, setPage }) {
  const [open, setOpen] = useState(false)

  return (
    <header className="header">
      <div className="nav-wrap">
        <button className="brand" onClick={() => setPage('Home')}>
          <span className="brand-mark"><Landmark size={22} /></span>
          <span>
            HERI<span>TRACE</span>
            <small>REDISCOVER HISTORY</small>
          </span>
        </button>

        <nav className={open ? 'nav-links open' : 'nav-links'}>
          {navItems.map(n => (
            <button
              key={n}
              className={page === n ? 'nav-link active' : 'nav-link'}
              onClick={() => {
                setPage(n)
                setOpen(false)
              }}
            >
              {n}
            </button>
          ))}
        </nav>

        <button
          className="mobile-menu"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X /> : <Menu />}
        </button>

        <button
          className="nav-cta"
          onClick={() => setPage('Interactive Map')}
        >
          Explore map <ArrowRight size={16} />
        </button>
      </div>
    </header>
  )
}

function SectionTitle({ eyebrow, title, desc }) {
  return (
    <div className="section-title">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {desc && <p>{desc}</p>}
    </div>
  )
}

function PlaceCard({ place, onOpen }) {
  return (
    <article className="place-card">
      <div
        className="place-image"
        style={{ backgroundImage: `url(${place.image})` }}
      >
        <span className="pill">{place.category}</span>
      </div>

      <div className="place-body">
        <div className="place-meta">
          <MapPin size={14} /> {place.city}
        </div>

        <h3>{place.currentName}</h3>
        <p className="old-name">Earlier name · {place.oldName}</p>
        <p>{place.summary}</p>

        <button className="text-button" onClick={() => onOpen(place)}>
          Explore story <ArrowRight size={15} />
        </button>
      </div>
    </article>
  )
}

function MapView({ selected, setSelected, heritagePlaces }) {
  return (
    <MapContainer
      center={[13.6288, 79.4192]}
      zoom={13}
      scrollWheelZoom={true}
      className="leaflet-map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {[...places, ...heritagePlaces]
  .filter(p => {
    const lat = p.latitude ?? p.coords?.[0]
    const lng = p.longitude ?? p.coords?.[1]
    return Number.isFinite(Number(lat)) && Number.isFinite(Number(lng))
  })
  .map(p => (
        <Marker
          key={p.id}
        position={[
  Number(p.latitude ?? p.coords?.[0]),
  Number(p.longitude ?? p.coords?.[1])
]}

          icon={pin}
          eventHandlers={{
            click: () => setSelected(p)
          }}
        >
          <Popup>
            <b>{p.currentName || p.name}</b>
            <br />
            {p.oldName || p.old_name}
            <br />
            <button onClick={() => setSelected(p)}>
              View details
            </button>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}

function App() {
  const [page, setPage] = useState('Home')
  const [heritagePlaces, setHeritagePlaces] = useState([])
  // COMMUNITY SUBMISSIONS
const [communitySuggestions, setCommunitySuggestions] = useState([])
const [suggestionsLoading, setSuggestionsLoading] = useState(false)
  // ADMIN HERITAGE FORM
const [placeForm, setPlaceForm] = useState({
  name: '',
  old_name: '',
  description: '',
  location: '',
  category: '',
  latitude: '',
  longitude: '',
  image_url: '',
  is_published: false
})

const [editingPlaceId, setEditingPlaceId] = useState(null)
const [adminFormMessage, setAdminFormMessage] = useState('')
const [savingPlace, setSavingPlace] = useState(false)
const [placesLoading, setPlacesLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('All')
  const [chosen, setChosen] = useState([1, 2])
  const [submitted, setSubmitted] = useState(false)

  // ADMIN AUTHENTICATION
  const ADMIN_UID = '3bbfcbbe-5b07-46f4-9fa8-bd429a046191'

  const [adminUser, setAdminUser] = useState(null)
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [adminError, setAdminError] = useState('')
  const [adminLoading, setAdminLoading] = useState(false)
  const [isRecoveringPassword, setIsRecoveringPassword] = useState(false)
const [newAdminPassword, setNewAdminPassword] = useState('')
const [confirmAdminPassword, setConfirmAdminPassword] = useState('')
const [recoveryMessage, setRecoveryMessage] = useState('')

  // CHECK EXISTING ADMIN SESSION
 // FETCH HERITAGE PLACES FROM SUPABASE
useEffect(() => {
  const fetchHeritagePlaces = async () => {
    setPlacesLoading(true)

    const { data, error } = await supabase
      .from('heritage_places')
      .select('*')
      .eq('is_published', true)

    if (error) {
      console.error('Error fetching heritage places:', error.message)
    } else {
      setHeritagePlaces(data || [])
    }

    setPlacesLoading(false)
  }

  fetchHeritagePlaces()
}, [])

// CHECK EXISTING ADMIN SESSION
useEffect(() => {
  supabase.auth.getSession().then(({ data, error }) => {
    if (error) {
      console.error('Session check failed:', error.message)
      return
    }

    const user = data.session?.user
    setAdminUser(user?.id === ADMIN_UID ? user : null)
  })

  const { data: listener } = supabase.auth.onAuthStateChange(
    (event, session) => {
      const user = session?.user

      setAdminUser(user?.id === ADMIN_UID ? user : null)

      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoveringPassword(true)
        setRecoveryMessage('')
      }
    }
  )

  return () => {
    listener.subscription.unsubscribe()
  }
}, [])

  // ADMIN LOGIN
  const handleAdminLogin = async (e) => {
    e.preventDefault()

    setAdminLoading(true)
    setAdminError('')

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: adminEmail,
        password: adminPassword
      })

      if (error) {
        setAdminError(error.message)
      } else if (data.user?.id !== ADMIN_UID) {
        await supabase.auth.signOut()
        setAdminError(
          'This account is not authorized as HERITRACE admin.'
        )
      } else {
        setAdminUser(data.user)
        setAdminPassword('')
      }
    } catch (error) {
      setAdminError(
        error.message || 'Login failed. Please try again.'
      )
    } finally {
      setAdminLoading(false)
    }
  }
  const handlePasswordUpdate = async (e) => {
  e.preventDefault()
  setRecoveryMessage('')

  if (newAdminPassword.length < 8) {
    setRecoveryMessage('Password must contain at least 8 characters.')
    return
  }

  if (newAdminPassword !== confirmAdminPassword) {
    setRecoveryMessage('Passwords do not match.')
    return
  }

  setAdminLoading(true)

  try {
    const { error } = await supabase.auth.updateUser({
      password: newAdminPassword
    })

    if (error) {
      setRecoveryMessage(error.message)
    } else {
      setRecoveryMessage('Password updated successfully! You can now log in.')
      setIsRecoveringPassword(false)
      setAdminPassword('')
      setNewAdminPassword('')
      setConfirmAdminPassword('')
    }
  } catch (error) {
    setRecoveryMessage(error.message || 'Password update failed.')
  } finally {
    setAdminLoading(false)
  }
}
// SEND ADMIN PASSWORD RECOVERY EMAIL
const handleForgotPassword = async () => {
  if (!adminEmail) {
    setAdminError('Please enter your admin email first.')
    return
  }

  setAdminLoading(true)
  setAdminError('')

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(
      adminEmail,
      {
        redirectTo: 'http://localhost:5173/'
      }
    )

    if (error) {
      setAdminError(error.message)
    } else {
      setAdminError('Password recovery email sent. Check your inbox.')
    }
  } catch (error) {
    setAdminError(error.message || 'Could not send recovery email.')
  } finally {
    setAdminLoading(false)
  }
}

  // ADMIN LOGOUT
  const handleAdminLogout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      setAdminError(error.message)
      return
    }

    setAdminUser(null)
    setAdminPassword('')
    setAdminError('')
    setPage('Home')
  }

  // SEARCH RESULTS
  // COMBINE LOCAL AND SUPABASE HERITAGE PLACES
const allHeritagePlaces = useMemo(() => {
  const databasePlaces = heritagePlaces
    .filter(p => p.is_published)
    .map(p => ({
      id: p.id,
      currentName: p.name,
      oldName: p.old_name || 'Historical name unavailable',
      city: p.location || '',
      address: p.location || '',
      category: p.category || 'Historic landmark',
      tags: [],
      image: p.image_url || '',
      history: p.description || 'Historical information coming soon.',
      importance: p.description || '',
      hours: 'Please verify locally',
      period: 'Historical record'
    }))

  return [...places, ...databasePlaces]
}, [heritagePlaces])

// SEARCH RESULTS
const results = useMemo(
  () =>
    allHeritagePlaces.filter(p =>
      (filter === 'All' || p.category === filter) &&
      [
        p.oldName,
        p.currentName,
        p.city,
        ...(p.tags || [])
      ]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase())
    ),
  [allHeritagePlaces, query, filter]
)
  const openPlace = p => {
    setSelected(p)
    setPage('Landmark Details')
  }

  const goMap = () => setPage('Interactive Map')

  const toggleChosen = id => {
    setChosen(old =>
      old.includes(id)
        ? old.filter(x => x !== id)
        : [...old, id]
    )
  }

  // HOME HERO
  const hero = (
    <section className="hero">
      <div className="hero-overlay"></div>

      <div className="hero-content">
        <div className="hero-kicker">
          <span></span> SMART HERITAGE NAVIGATION
        </div>

        <h1>
          Every Street Has
          <br />
          <em>a Story.</em> Discover Yours.
        </h1>

        <p>
          Explore forgotten street names, discover hidden heritage,
          and navigate history with confidence.
        </p>

        <div className="hero-search">
          <Search size={20} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e =>
              e.key === 'Enter' && setPage('Explore Heritage')
            }
            placeholder="Search old street names or historical landmarks..."
          />
          <button onClick={() => setPage('Explore Heritage')}>
            Search <ArrowRight size={16} />
          </button>
        </div>

        <div className="hero-actions">
          <button
            className="button-gold"
            onClick={() => setPage('Explore Heritage')}
          >
            Explore heritage <ArrowRight size={17} />
          </button>

          <button className="button-outline" onClick={goMap}>
            <MapPin size={17} /> Discover on map
          </button>
        </div>
      </div>

      <div className="hero-caption">
        <span>01 / HERITAGE EXPLORATION</span>
        <span>PAST MEETS PRESENT</span>
      </div>
    </section>
  )

  // HOME PAGE
  const home = (
    <>
      {hero}

      <section className="intro-strip">
        <div>
          <span className="eyebrow">A NEW WAY TO EXPERIENCE PLACE</span>
          <h2>History should be <em>easy to find.</em></h2>
        </div>

        <p>
          HERITRACE bridges the gap between historical place references
          and the streets visitors see today — helping communities
          preserve memory while making exploration simpler.
        </p>
      </section>

      <section className="section">
        <SectionTitle
          eyebrow="DISCOVER THE STORIES"
          title="Featured heritage places"
          desc="Explore sample landmark records and see how historical names connect to today's map."
        />

        <div className="cards-grid">
         {allHeritagePlaces.slice(0, 3).map(p => (
  <PlaceCard
    key={p.id}
    place={p}
    onOpen={openPlace}
  />
))}
        </div>

        <div className="center">
          <button
            className="button-dark"
            onClick={() => setPage('Explore Heritage')}
          >
            Explore all places <ArrowRight size={16} />
          </button>
        </div>
      </section>

      <section className="compare-band">
        <div>
          <span className="eyebrow">THEN & NOW</span>
          <h2>
            One place.
            <br />
            <em>Two names.</em>
          </h2>
          <p>
            Connect the names found in old documents with the names
            used in today's streets and maps.
          </p>
          <button
            className="button-gold"
            onClick={() => setPage('Name Converter')}
          >
            Try the name converter <ArrowRight size={16} />
          </button>
        </div>

        <div className="compare-card">
          <div>
            <small>HISTORICAL NAME</small>
            <h3>Old Bazaar Road</h3>
            <span>ARCHIVE REFERENCE · DEMO</span>
          </div>

          <ArrowRight size={26} />

          <div>
            <small>PRESENT-DAY NAME</small>
            <h3>Heritage Market Street</h3>
            <span>CURRENT LABEL · DEMO</span>
          </div>
        </div>
      </section>

      <section className="section tours-preview">
        <SectionTitle
          eyebrow="WALK WITH CONTEXT"
          title="Routes worth remembering"
          desc="Build a simple walking plan from selected heritage stops."
        />

        <div className="tour-grid">
          {tours.map(t => (
            <div className="tour-card" key={t.id}>
              <div className="tour-icon"><Footprints /></div>
              <span className="eyebrow">{t.level} WALK</span>
              <h3>{t.name}</h3>

              <div className="tour-stats">
                <span><Route size={15} />{t.distance}</span>
                <span><Clock3 size={15} />{t.time}</span>
              </div>

              <button
                className="text-button"
                onClick={() => setPage('Walking Tours')}
              >
                View route <ArrowRight size={15} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="sdg-band">
        <div className="sdg-number">11</div>

        <div>
          <span className="eyebrow">SUPPORTING THE UNITED NATIONS SDGs</span>
          <h2>Sustainable cities protect their stories.</h2>
          <p>
            HERITRACE supports SDG 11 by making cultural heritage
            easier to discover, document, and appreciate through
            more informed, responsible tourism.
          </p>
        </div>

        <button
          className="button-outline light"
          onClick={() => setPage('About Project')}
        >
          About the project <ArrowRight size={16} />
        </button>
      </section>
    </>
  )

  // EXPLORE HERITAGE PAGE
  const explore = (
    <main className="page-shell">
      <SectionTitle
        eyebrow="THE HERITAGE DIRECTORY"
        title="Explore heritage"
        desc="Search historical and present-day names, then open a place to discover its story."
      />

      <div className="search-toolbar">
        <div className="search-input">
          <Search />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search old name, current name, city..."
          />
        </div>

        <div className="select-wrap">
          <Filter size={16} />
          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option>All</option>
            <option>Historic street</option>
            <option>Historic landmark</option>
          </select>
        </div>
      </div>

      <div className="result-count">
        {results.length} matching demonstration records
        <span>{statusLabel}</span>
      </div>

      <div className="cards-grid">
        {results.map(p => (
          <PlaceCard
            key={p.id}
            place={p}
            onOpen={openPlace}
          />
        ))}
      </div>

      {!results.length && (
        <div className="empty-state">
          No matching places yet. Try another spelling or a shorter search term.
        </div>
      )}
    </main>
  )

  // INTERACTIVE MAP PAGE
  const mapPage = (
    <main className="page-shell">
      <SectionTitle
        eyebrow="FIND YOUR WAY"
        title="Interactive heritage map"
        desc="Select a marker to inspect its historical and current names. Map positions are illustrative demo coordinates."
      />

      <div className="map-layout">
        <div className="map-list">
         {allHeritagePlaces.map(p => (
            <button
              className={
                selected?.id === p.id
                  ? 'map-place selected'
                  : 'map-place'
              }
              key={p.id}
              onClick={() => setSelected(p)}
            >
              <MapPin />
              <span>
                <b>{p.currentName}</b>
                <small>Earlier: {p.oldName}</small>
              </span>
              <ChevronRight />
            </button>
          ))}

          <div className="map-note">
            Map uses OpenStreetMap. Allow location access in your browser
            if you want to use its built-in location controls.
          </div>
        </div>

        <div className="map-frame">
          <MapView
            selected={selected}
            setSelected={setSelected}
            heritagePlaces={heritagePlaces}
          />
        </div>
      </div>

      {selected && (
        <div className="map-selected">
          <b>{selected.currentName}</b>
          <span>{selected.oldName}</span>
          <button
            className="text-button"
            onClick={() => openPlace(selected)}
          >
            Open landmark details <ArrowRight size={15} />
          </button>
        </div>
      )}
    </main>
  )

  // NAME CONVERTER PAGE
  const converter = (
    <main className="page-shell">
      <SectionTitle
        eyebrow="PAST ↔ PRESENT"
        title="Old-to-new name converter"
        desc="Look up a remembered or archival name and compare it with the present-day label."
      />

      <div className="converter-box">
        <div className="search-input">
          <Search />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Enter an old or current place name..."
          />
        </div>

        <div className="conversion-list">
          {results.map(p => (
            <div className="conversion-row" key={p.id}>
              <div>
                <small>HISTORICAL / ALTERNATIVE NAME</small>
                <h3>{p.oldName}</h3>
                <p>{p.city} · {p.category}</p>
              </div>

              <div className="conversion-arrow">
                <ArrowRight />
              </div>

              <div>
                <small>CURRENT / MATCHED NAME</small>
                <h3>{p.currentName}</h3>
                <p>{p.address}</p>
              </div>

              <button
                className="icon-button"
                onClick={() => openPlace(p)}
                aria-label="Open details"
              >
                <ChevronRight />
              </button>
            </div>
          ))}
        </div>

        {!results.length && (
          <p className="empty-state">
            No match found. Try another spelling or browse the heritage directory.
          </p>
        )}
      </div>

      <p className="disclaimer">
        <ShieldCheck size={17} />
        Name pairs are demonstration records only. Confirm all name changes
        using reliable local sources before publishing.
      </p>
    </main>
  )

  // WALKING TOURS PAGE
  const toursPage = (
    <main className="page-shell">
      <SectionTitle
        eyebrow="PLAN YOUR DISCOVERY"
        title="Smart walking tours"
        desc="Choose heritage stops and create a simple visit plan. Route ordering and distance are demonstration estimates."
      />

      <div className="planner-layout">
        <div className="planner-panel">
          <h3><Route /> Build your walking route</h3>
          <p>Select the places you'd like to visit.</p>

          {allHeritagePlaces.map(p => (
            <label className="check-place" key={p.id}>
              <input
                type="checkbox"
                checked={chosen.includes(p.id)}
                onChange={() => toggleChosen(p.id)}
              />
              <span>
                <b>{p.currentName}</b>
                <small>{p.oldName}</small>
              </span>
            </label>
          ))}

          <div className="route-summary">
            <span>{chosen.length} stops selected</span>
            <b>
              Estimated route: {chosen.length > 1 ? '2.5–4 km' : '1 stop'}
            </b>
            <small>
              Indicative only — verify pedestrian access and route conditions.
            </small>
          </div>
                    <button
            className="button-dark full"
            disabled={chosen.length === 0}
            onClick={() => {
              const selectedPlaces = allHeritagePlaces.filter(
                p => chosen.includes(p.id)
              )

              if (!selectedPlaces.length) return

              const getLocation = p => {
                if (
                  p.latitude != null &&
                  p.longitude != null
                ) {
                  return `${p.latitude},${p.longitude}`
                }

                return p.address || p.location || p.currentName
              }

              const destination = getLocation(
                selectedPlaces[selectedPlaces.length - 1]
              )

              const waypoints = selectedPlaces
                .slice(0, -1)
                .map(getLocation)
                .join('|')

              const mapsUrl =
                `https://www.google.com/maps/dir/?api=1` +
                `&origin=Current+Location` +
                `&destination=${encodeURIComponent(destination)}` +
                `&travelmode=walking` +
                (waypoints
                  ? `&waypoints=${encodeURIComponent(waypoints)}`
                  : '')

              window.open(
                mapsUrl,
                '_blank',
                'noopener,noreferrer'
              )
            }}
          >
            <Navigation size={16} /> Start Walking Tour
          </button>

          <button className="button-dark full" onClick={goMap}>
            View selected places on map <ArrowRight size={16} />
          </button>
        </div>

        <div className="route-preview">
          <div className="route-preview-head">
            <span className="eyebrow">YOUR ITINERARY</span>
            <h3>A walk through local stories</h3>
            <p>Suggested visit order</p>
          </div>

          {allHeritagePlaces
  .filter(p => chosen.includes(p.id))
            .map((p, i) => (
              <div className="route-stop" key={p.id}>
                <span className="stop-no">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <b>{p.currentName}</b>
                  <small>{p.oldName}</small>
                </div>
                <span className="stop-time">
                  {i === 0 ? 'Start' : `Stop ${i + 1}`}
                </span>
              </div>
            ))}

          {!chosen.length && (
            <div className="empty-state">
              Select at least one place to build your route.
            </div>
          )}
        </div>
      </div>
    </main>
  )

  // LANDMARK DETAILS PAGE
  const details = selected ? (
    <main className="page-shell detail-page">
      <button
        className="back-link"
        onClick={() => setPage('Explore Heritage')}
      >
        ← Back to explore
      </button>

      <div
        className="detail-hero"
        style={{
          backgroundImage:
            `linear-gradient(90deg,rgba(13,31,48,.85),rgba(13,31,48,.18)),url(${selected.image})`
        }}
      >
        <span className="pill">{selected.category}</span>
        <h1>{selected.currentName}</h1>
        <p>Earlier name: {selected.oldName}</p>
      </div>

      <div className="detail-grid">
        <article>
          <span className="eyebrow">THE STORY</span>
          <h2>History & context</h2>
          <p>{selected.history}</p>

          <h3>Cultural significance</h3>
          <p>{selected.importance}</p>

          <div className="source-warning">
            <ShieldCheck />
            <span>
              <b>Research note</b>
              <br />
              This is illustrative content. Verify names, dates,
              photographs, and historical claims before public use.
            </span>
          </div>
        </article>

        <aside className="detail-facts">
          <h3>Place information</h3>
          <p><MapPin /> {selected.address}</p>
          <p><Clock3 /> Opening hours: {selected.hours}</p>
          <p><History /> Record: {selected.period}</p>

          <button
            className="button-dark full"
            onClick={() => setPage('Interactive Map')}
          >
            <Navigation size={16} /> Find on map
          </button>
                    <button
            className="button-dark full"
            onClick={() => {
              const destination =
                selected.latitude != null && selected.longitude != null
                  ? `${selected.latitude},${selected.longitude}`
                  : selected.address || selected.currentName

              window.open(
                `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`,
                '_blank',
                'noopener,noreferrer'
              )
            }}
          >
            <Navigation size={16} /> Get Directions
          </button>

          <button
            className="button-outline dark-outline full"
            onClick={() => setSubmitted(true)}
          >
            {submitted ? 'Saved to demo guide' : 'Save to offline guide'}
            <Download size={16} />
          </button>

          <p className="tiny-note">
            Offline save is a prototype interaction; persistent offline
            storage is not configured.
          </p>
        </aside>
      </div>
    </main>
  ) : (
    <main className="page-shell empty-state">
      Choose a landmark from Explore Heritage.
    </main>
  )
// SUBMIT COMMUNITY CONTRIBUTION
const handleCommunitySubmit = async (e) => {
  e.preventDefault()

  const form = e.currentTarget
  const formData = new FormData(form)

  const { error } = await supabase
    .from('community_suggestions')
    .insert([{
      submitter_name: formData.get('submitter_name'),
      suggested_old_name: formData.get('suggested_old_name'),
      place_name: formData.get('place_name'),
      description: formData.get('description'),
      source: formData.get('source'),
      status: 'pending'
    }])

  if (error) {
    alert('Submission failed: ' + error.message)
    return
  }

  alert('Your contribution was submitted successfully!')
  form.reset()
}
  // COMMUNITY PAGE
  const community = (
    <main className="page-shell">
      <SectionTitle
        eyebrow="LOCAL KNOWLEDGE MATTERS"
        title="Community heritage"
        desc="Help improve the heritage record by suggesting a name correction or a missing place."
      />

      <div className="community-grid">
        <div className="community-copy">
          <div className="feature-icon"><Users /></div>
          <h2>Every local memory adds a new layer.</h2>
          <p>
            Residents, researchers, and visitors can contribute information.
            In a production system, submissions would be reviewed by an
            administrator before appearing publicly.
          </p>

          <div className="community-benefit">
            <CheckCircle2 /> Corrections reviewed before publishing
          </div>
          <div className="community-benefit">
            <CheckCircle2 /> Sources and evidence can be attached
          </div>
          <div className="community-benefit">
            <CheckCircle2 /> Help preserve local place-name history
          </div>
        </div>

        <form
  className="contribution-form"
  onSubmit={handleCommunitySubmit}
>
          <span className="eyebrow">SUBMIT A CONTRIBUTION</span>
          <h3>Suggest a place or correction</h3>

          <label>
            name="submitter_name"
            <input required placeholder="Name" />
          </label>

          <label>
            Contribution type
            <select>
              <option>Correct a place name</option>
              <option>Suggest a missing landmark</option>
              <option>Report an incorrect map location</option>
              <option>Share historical photograph details</option>
            </select>
          </label>

          <label>
            name="suggested_old_name"
            <input required placeholder="Enter historical name" />
          </label>

          <label>
            name="place_name" 
            <input required placeholder="Enter current name or details" />
          </label>

          <label>
           	"name="source"
            <textarea
              rows="4"
              placeholder="Mention archive, book, municipal record, interview, or source link..."
            />
          </label>

          <button className="button-dark full">
            Submit for review <ArrowRight size={16} />
          </button>

          {submitted && (
            <p className="success-message">
              <CheckCircle2 />
              Demo submission received locally. No server upload occurred.
            </p>
          )}
        </form>
      </div>
    </main>
  )

  // ABOUT PAGE
  const about = (
    <main className="page-shell">
      <SectionTitle
        eyebrow="ABOUT HERITRACE"
        title="Rediscover history. Navigate the future."
        desc="A smart heritage navigation concept connecting historical place names with the present-day city."
      />

      <div className="about-layout">
        <div className="about-card">
          <span className="eyebrow">THE CHALLENGE</span>
          <h2>When names change, stories can become harder to find.</h2>
          <p>
            Visitors may encounter old street or landmark names in books,
            family stories, maps, or archival references that differ from
            current signboards. HERITRACE demonstrates a way to connect
            those names with mapped places and accessible heritage information.
          </p>
        </div>

        <div className="about-points">
          <div>
            <Compass />
            <h3>Discover</h3>
            <p>Search by old, current, and alternative names.</p>
          </div>
          <div>
            <History />
            <h3>Preserve</h3>
            <p>Keep name history and source notes together.</p>
          </div>
          <div>
            <Footprints />
            <h3>Navigate</h3>
            <p>Explore places through map views and walking plans.</p>
          </div>
        </div>
      </div>

      <div className="sdg-explain">
        <div className="sdg-number">11</div>
        <div>
          <span className="eyebrow">
            SDG 11 · SUSTAINABLE CITIES AND COMMUNITIES
          </span>
          <h2>Protect cultural and natural heritage.</h2>
          <p>
            The project aligns with SDG target 11.4, which calls for
            strengthening efforts to protect and safeguard the world's
            cultural and natural heritage. HERITRACE is an academic
            prototype illustrating how digital discovery can support
            heritage awareness and more informed tourism.
          </p>
        </div>
      </div>

      <div className="feature-row">
        {[
          [QrCode, 'QR discovery', 'A future-ready QR entry point for on-site heritage stories.'],
          [Headphones, 'Audio guide', 'A planned audio narration feature for accessible exploration.'],
          [Languages, 'Local languages', 'A multilingual-ready interface for regional place names.'],
          [Download, 'Offline guide', 'A concept for saving selected heritage content.']
        ].map(([Icon, title, desc]) => (
          <div className="feature-mini" key={title}>
            <Icon />
            <b>{title}</b>
            <p>{desc}</p>
          </div>
        ))}
      </div>
    </main>
  )
// SAVE HERITAGE PLACE
const handleSavePlace = async (e) => {
  e.preventDefault()
  setSavingPlace(true)
  setAdminFormMessage('')

  const placeData = {
    ...placeForm,
    latitude: placeForm.latitude === '' ? null : Number(placeForm.latitude),
    longitude: placeForm.longitude === '' ? null : Number(placeForm.longitude)
  }

  const { error } = editingPlaceId
    ? await supabase
        .from('heritage_places')
        .update(placeData)
        .eq('id', editingPlaceId)
    : await supabase
        .from('heritage_places')
        .insert([placeData])

  setSavingPlace(false)

  if (error) {
    setAdminFormMessage('Error: ' + error.message)
    return
  }

  const { data, error: fetchError } = await supabase
    .from('heritage_places')
    .select('*')
    .order('created_at', { ascending: false })

  if (fetchError) {
    setAdminFormMessage('Saved, but refresh failed: ' + fetchError.message)
    return
  }

  setHeritagePlaces(data || [])
  setPlaceForm({
    name: '',
    old_name: '',
    description: '',
    location: '',
    category: '',
    latitude: '',
    longitude: '',
    image_url: '',
    is_published: false
  })
  setEditingPlaceId(null)
  setAdminFormMessage('Heritage place saved successfully!')
}
// FETCH COMMUNITY SUBMISSIONS
const fetchCommunitySuggestions = async () => {
  setSuggestionsLoading(true)

  const { data, error } = await supabase
    .from('community_suggestions')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching suggestions:', error.message)
    setSuggestionsLoading(false)
    return
  }

  setCommunitySuggestions(data || [])
  setSuggestionsLoading(false)
}
// EDIT HERITAGE PLACE
const handleEditPlace = (place) => {
  setEditingPlaceId(place.id)

  setPlaceForm({
    name: place.name || '',
    old_name: place.old_name || '',
    description: place.description || '',
    location: place.location || '',
    category: place.category || '',
    latitude: place.latitude ?? '',
    longitude: place.longitude ?? '',
    image_url: place.image_url || '',
    is_published: place.is_published ?? false
  })

  setAdminFormMessage('')
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// DELETE HERITAGE PLACE
const handleDeletePlace = async (id) => {
  const confirmed = window.confirm(
    'Are you sure you want to delete this heritage place?'
  )

  if (!confirmed) return

  const { error } = await supabase
    .from('heritage_places')
    .delete()
    .eq('id', id)

  if (error) {
    alert('Delete failed: ' + error.message)
    return
  }

  setHeritagePlaces(prev => prev.filter(place => place.id !== id))
  alert('Heritage place deleted successfully!')
}
// TOGGLE PUBLISH STATUS
const handleTogglePublish = async (place) => {
  const newStatus = !place.is_published

  const { error } = await supabase
    .from('heritage_places')
    .update({ is_published: newStatus })
    .eq('id', place.id)

  if (error) {
    alert('Status update failed: ' + error.message)
    return
  }

  setHeritagePlaces(prev =>
    prev.map(item =>
      item.id === place.id
        ? { ...item, is_published: newStatus }
        : item
    )
  )
}
  // ADMIN DASHBOARD
  const admin = adminUser ? (
    <main className="page-shell">
      <SectionTitle
        eyebrow="PRIVATE ADMIN AREA"
        title="Welcome to HERITRACE Admin"
        desc="Manage heritage information and community contributions."
      />

      <div className="admin-stats">
        <div>
          <span>Admin account</span>
          <b style={{ fontSize: '14px' }}>Authorized</b>
        </div>

        <div>
          <span>Account email</span>
          <b style={{ fontSize: '14px' }}>{adminUser.email}</b>
        </div>

        <div>
          <span>Access</span>
          <b style={{ fontSize: '14px' }}>Private</b>
        </div>
      </div>
      <div className="admin-table-wrap">
  <h3>{editingPlaceId ? 'Edit Heritage Place' : 'Add Heritage Place'}</h3>

  <form className="contribution-form" onSubmit={handleSavePlace}>

    <label>
      Place Name
      <input
        value={placeForm.name}
        onChange={e => setPlaceForm({...placeForm, name: e.target.value})}
        placeholder="Enter current place name"
        required
      />
    </label>

    <label>
      Old Name
      <input
        value={placeForm.old_name}
        onChange={e => setPlaceForm({...placeForm, old_name: e.target.value})}
        placeholder="Enter historical name"
      />
    </label>

    <label>
      Description
      <textarea
        value={placeForm.description}
        onChange={e => setPlaceForm({...placeForm, description: e.target.value})}
        placeholder="Enter place description"
      />
    </label>

    <label>
      Location
      <input
        value={placeForm.location}
        onChange={e => setPlaceForm({...placeForm, location: e.target.value})}
        placeholder="City or area"
      />
    </label>

    <label>
      Category
      <input
        value={placeForm.category}
        onChange={e => setPlaceForm({...placeForm, category: e.target.value})}
        placeholder="Temple, Fort, Monument..."
      />
    </label>

    <label>
      Latitude
      <input
        type="number"
        step="any"
        value={placeForm.latitude}
        onChange={e => setPlaceForm({...placeForm, latitude: e.target.value})}
      />
    </label>

    <label>
      Longitude
      <input
        type="number"
        step="any"
        value={placeForm.longitude}
        onChange={e => setPlaceForm({...placeForm, longitude: e.target.value})}
      />
    </label>

    <label>
      Image URL
      <input
        value={placeForm.image_url}
        onChange={e => setPlaceForm({...placeForm, image_url: e.target.value})}
        placeholder="Paste image URL"
      />
    </label>

    <label>
      <input
        type="checkbox"
        checked={placeForm.is_published}
        onChange={e => setPlaceForm({...placeForm, is_published: e.target.checked})}
      />
      Publish this place
    </label>

    {adminFormMessage && <p>{adminFormMessage}</p>}

    <button className="button-dark full" type="submit" disabled={savingPlace}>
      {savingPlace ? 'Saving...' : editingPlaceId ? 'Update Place' : 'Add Heritage Place'}
    </button>

  </form>
</div>
<div className="admin-table-wrap">
  <h3>Existing Heritage Places</h3>

  {heritagePlaces.length === 0 ? (
    <p>No heritage places found. Add your first place above.</p>
  ) : (
    heritagePlaces.map(place => (
      <div
        key={place.id}
        style={{
          padding: '18px',
          borderBottom: '1px solid #ddd',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '15px',
          flexWrap: 'wrap'
        }}
      >
        <div>
          <b>{place.name}</b>
          <p>{place.old_name || 'No old name added'}</p>
          <small>
            Status: {place.is_published ? 'Published' : 'Draft'}
          </small>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            className="button-dark"
            type="button"
            onClick={() => handleEditPlace(place)}
          >
            Edit
          </button>

          <button
            className="button-dark"
            type="button"
            onClick={() => handleDeletePlace(place.id)}
          >
            Delete
          </button>
                    <button
            className="button-dark"
            type="button"
            onClick={() => handleTogglePublish(place)}
          >
            {place.is_published ? 'Unpublish' : 'Publish'}
          </button>
        </div>
      </div>
    ))
  )}
</div>
{/* COMMUNITY SUBMISSIONS */}
<div className="admin-table-wrap">
  <h3>Community Contributions</h3>

  <button
    className="button-dark"
    type="button"
    onClick={fetchCommunitySuggestions}
    disabled={suggestionsLoading}
  >
    {suggestionsLoading ? 'Loading...' : 'Load Submissions'}
  </button>

  {communitySuggestions.length === 0 ? (
    <p>No submissions loaded yet.</p>
  ) : (
    communitySuggestions.map(item => (
      <div
        key={item.id}
        style={{
          padding: '18px',
          borderBottom: '1px solid #ddd'
        }}
      >
        <b>{item.place_name}</b>
        <p>Submitted by: {item.submitter_name}</p>
        <p>Historical name: {item.suggested_old_name}</p>
        <p>Evidence: {item.source || 'Not provided'}</p>
        <small>Status: {item.status}</small>
      </div>
    ))
  )}
</div>

      <button className="button-dark" onClick={handleAdminLogout}>
        Sign out
      </button>
    </main>
  ) : (
    <main className="page-shell">
      <SectionTitle
        eyebrow="RESTRICTED ACCESS"
        title="Admin Login"
        desc="Only the authorized HERITRACE administrator can enter this dashboard."
      />

      <form
        className="contribution-form"
        onSubmit={isRecoveringPassword ? handlePasswordUpdate : handleAdminLogin}
      >
        {isRecoveringPassword ? (
  <>
    <span className="eyebrow">ACCOUNT RECOVERY</span>
    <h3>Reset Admin Password</h3>

    <label>
      New Password
      <input
        type="password"
        value={newAdminPassword}
        onChange={e => setNewAdminPassword(e.target.value)}
        placeholder="Enter new password"
        required
        minLength={8}
      />
    </label>

    <label>
      Confirm New Password
      <input
        type="password"
        value={confirmAdminPassword}
        onChange={e => setConfirmAdminPassword(e.target.value)}
        placeholder="Confirm new password"
        required
        minLength={8}
      />
    </label>

    {recoveryMessage && (
      <p style={{ color: '#b91c1c' }}>
        {recoveryMessage}
      </p>
    )}

    <button
      className="button-dark full"
      type="submit"
      disabled={adminLoading}
    >
      {adminLoading ? 'Updating...' : 'Update Password'}
    </button>
  </>
) : (
  <>
    <span className="eyebrow">PRIVATE ADMIN ACCOUNT</span>
    <h3>Sign in to HERITRACE</h3>

    <label>
      Email address
      <input
        type="email"
        value={adminEmail}
        onChange={e => setAdminEmail(e.target.value)}
        placeholder="Enter your admin email"
        required
      />
    </label>

    <label>
      Password
      <input
        type="password"
        value={adminPassword}
        onChange={e => setAdminPassword(e.target.value)}
        placeholder="Enter your admin password"
        required
      />
    </label>
    <label>
  Password
  <input
    type="password"
    value={adminPassword}
    onChange={e => setAdminPassword(e.target.value)}
    placeholder="Enter your admin password"
    required
  />
</label>

{/* FORGOT PASSWORD BUTTON */}
<button
  type="button"
  onClick={handleForgotPassword}
  disabled={adminLoading}
>
  Forgot Password?
</button>

    {adminError && (
      <p style={{ color: '#b91c1c' }}>
        {adminError}
      </p>
    )}

    <button
      className="button-dark full"
      type="submit"
      disabled={adminLoading}
    >
      {adminLoading ? 'Signing in...' : 'Secure Admin Login'}
    </button>
  </>
)}
      </form>
    </main>
  )

  // PAGE ROUTING
  let content =
    page === 'Home' ? home :
    page === 'Explore Heritage' ? explore :
    page === 'Interactive Map' ? mapPage :
    page === 'Name Converter' ? converter :
    page === 'Walking Tours' ? toursPage :
    page === 'Landmark Details' ? details :
    page === 'Community' ? community :
    page === 'About Project' ? about :
    admin

  return (
    <>
      <Header
        page={page}
        setPage={p => {
          setPage(p)
          setSelected(null)
        }}
      />

      {page !== 'Home' && (
        <div className="page-topline">
          <span>HERITRACE / {page.toUpperCase()}</span>
          <span>REDISCOVER HISTORY. NAVIGATE THE FUTURE.</span>
        </div>
      )}

      {content}

      <footer className="footer">
        <div className="footer-main">
          <div className="brand footer-brand">
            <span className="brand-mark"><Landmark /></span>
            <span>
              HERI<span>TRACE</span>
              <small>REDISCOVER HISTORY</small>
            </span>
          </div>

          <p>
            Connecting yesterday's place names with today's journeys.
          </p>

          <div className="footer-nav">
            {navItems.slice(1, 7).map(n => (
              <button key={n} onClick={() => setPage(n)}>
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 HERITRACE · Academic prototype</span>
          <span>
            Sample records are illustrative and require verification.
          </span>
        </div>
      </footer>
    </>
  )
}

export default App
