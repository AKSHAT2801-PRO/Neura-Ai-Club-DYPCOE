
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

const sections = [
  {
    id: 'upcoming',
    title: 'Upcoming Events',
    key: 'upcoming',
    empty: 'No upcoming events announced yet. Stay tuned!',
  },
  {
    id: 'ongoing',
    title: 'Ongoing Events',
    key: 'ongoing',
    empty: 'Nothing is running right now. Check back soon.',
  },
  {
    id: 'past',
    title: 'Past Events',
    key: 'past',
    empty: 'Past events will be showcased here.',
  },
]

// Convert a date into YYYY-MM-DD format
function getDateKey(value) {
  if (!value) return ''

  if (value instanceof Date) {
    const year = value.getFullYear()
    const month = String(value.getMonth() + 1).padStart(2, '0')
    const day = String(value.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  return String(value).slice(0, 10)
}

// Display dates in a readable format
function formatDate(value) {
  const dateKey = getDateKey(value)
  if (!dateKey) return ''

  const [year, month, day] = dateKey.split('-').map(Number)

  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// Automatically divide events into three categories
function categorizeEvents(events) {
  const today = new Date()
  const todayKey = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')

  const grouped = {
    upcoming: [],
    ongoing: [],
    past: [],
  }

  events.forEach((event) => {
    const startDate = getDateKey(event.start_date || event.date)
    const endDate = getDateKey(event.end_date || event.start_date || event.date)

    if (!startDate) return

    if (todayKey < startDate) {
      grouped.upcoming.push(event)
    } else if (todayKey > endDate) {
      grouped.past.push(event)
    } else {
      grouped.ongoing.push(event)
    }
  })

  return grouped
}

const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.5, delay, ease: 'easeOut' },
})

function EventCard({ event, status }) {
  const eventDate = event.date
    || (event.start_date && event.end_date &&
      getDateKey(event.start_date) !== getDateKey(event.end_date)
      ? `${formatDate(event.start_date)} - ${formatDate(event.end_date)}`
      : formatDate(event.start_date))

  return (
    <article className="card event">
      <span className={`badge badge--${status}`}>{status}</span>

      <h3>{event.title}</h3>

      <p className="muted">
        {[eventDate, event.time, event.venue].filter(Boolean).join(' · ')}
      </p>

      {event.description && <p>{event.description}</p>}

      {event.link && (
        <a
          className="btn btn--ghost btn--sm"
          href={event.link}
          target="_blank"
          rel="noreferrer"
        >
          Learn more
        </a>
      )}
    </article>
  )
}

export default function Events() {
  const [events, setEvents] = useState({
    upcoming: [],
    ongoing: [],
    past: [],
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/events')

        if (!response.ok) {
          throw new Error('Failed to fetch events')
        }

        const data = await response.json()
        setEvents(categorizeEvents(data))
      } catch (err) {
        console.error('Error fetching events:', err)
        setError('Unable to load events. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [])

  return (
    <div className="events-page">
      <section className="page-hero">
        <motion.div {...rise()} className="container page-hero__inner">
          <p className="eyebrow">Events</p>
          <h1>Workshops, talks and more</h1>
          <p className="lead">
            Follow what Neura has done, what is happening now and what is next.
          </p>

          <div className="pills">
            {sections.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="pill">
                {s.title.replace(' Events', '')}
              </a>
            ))}
          </div>
        </motion.div>
      </section>

      <div className="container">
        {loading ? (
          <p className="empty">Loading events...</p>
        ) : error ? (
          <p className="empty">{error}</p>
        ) : (
          sections.map((s) => {
            const list = events[s.key] || []

            return (
              <section
                key={s.id}
                id={s.id}
                className="section events-section"
              >
                <motion.div
                  {...rise()}
                  className="section__head section__head--left"
                >
                  <h2>{s.title}</h2>
                </motion.div>

                {list.length ? (
                  <div className="grid grid--3">
                    {list.map((e) => (
                      <EventCard
                        key={e.id || e.title}
                        event={e}
                        status={s.key}
                      />
                    ))}
                  </div>
                ) : (
                  <motion.div {...rise()} className="empty">
                    <span className="empty__icon">◌</span>
                    <p>{s.empty}</p>
                  </motion.div>
                )}
              </section>
            )
          })
        )}
      </div>
    </div>
  )
}
