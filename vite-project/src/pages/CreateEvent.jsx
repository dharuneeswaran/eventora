
import { useForm } from 'react-hook-form'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../api'
import { useWorkspace } from '../context/WorkspaceContext'
import { ArrowLeft, CalendarPlus, ImagePlus } from 'lucide-react'

function CreateEvent() {
  const navigate = useNavigate()
  const { eventId } = useParams()
  const { activeWorkspace } = useWorkspace()
  const editing = Boolean(eventId)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(editing)
  const [imagePreview, setImagePreview] = useState('')
  const [existingImage, setExistingImage] = useState('')
  const [selectedImage, setSelectedImage] = useState(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm()

  const imageFileInput = register('imageFile')

  useEffect(() => {
    if (!eventId) return

    api.get(`/events/${eventId}`)
      .then(({ data }) => {
        reset({
          ...data,
          date: typeof data.date === 'string' ? data.date.slice(0, 10) : new Date(data.date).toISOString().slice(0, 10)
        })
        setExistingImage(data.image || '')
        setImagePreview(data.image || '')
      })
      .catch(error => setMessage(error.response?.data?.message || 'Unable to load event details.'))
      .finally(() => setInitialLoading(false))
  }, [eventId, reset])

  useEffect(() => {
    if (!imagePreview.startsWith('blob:')) return undefined
    return () => URL.revokeObjectURL(imagePreview)
  }, [imagePreview])

  const onSubmit = (data) => {
    setLoading(true)
    setMessage('')
    const formData = new FormData()
    for (const field of ['title', 'description', 'category', 'date', 'time', 'location']) {
      formData.append(field, data[field])
    }
    formData.append('ticketPrice', Number(data.ticketPrice))
    formData.append('availableTickets', Number(data.availableTickets))
    if (!editing && activeWorkspace?._id) formData.append('workspaceId', activeWorkspace._id)

    if (selectedImage) {
      formData.append('image', selectedImage)
    } else if (data.image) {
      formData.append('image', data.image)
    }

    const request = editing
      ? api.put(`/events/${eventId}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      : api.post('/events', formData, { headers: { 'Content-Type': 'multipart/form-data' } })

    request
      .then(response => {
        navigate('/admin', { state: { message: response.data.message } })
      })
      .catch(error => {
        setMessage(error.response?.data?.message || `Event ${editing ? 'update' : 'creation'} failed`)
      })
      .finally(() => setLoading(false))
  }

  if (initialLoading) {
    return <p className="mx-auto max-w-2xl px-4 py-12 text-slate-500">Loading event details…</p>
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/admin" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-violet-300 hover:text-violet-200">
        <ArrowLeft size={16} />Back to dashboard
      </Link>
      <form onSubmit={handleSubmit(onSubmit)}
        className="rounded-3xl border border-[#292929] bg-[#151515] p-6 shadow-[0_24px_60px_rgba(0,0,0,.28)] sm:p-8">

        <div className="mb-7 flex items-start gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-500/15 text-violet-300"><CalendarPlus size={22} /></span>
          <div>
            <h1 className="text-3xl font-bold text-white">
              {editing ? 'Edit event' : 'Create a new event'}
            </h1>
            <p className="mt-2 text-slate-400">Add the details people need to plan their visit.</p>
          </div>
        </div>

        <label className="block mb-2">Event Title</label>
        <input {...register('title', { required: 'Title is required' })}
          className="w-full border rounded-lg p-3 mb-1" />
        <p className="text-red-500 text-sm mb-3">{errors.title?.message}</p>

        <label className="block mb-2">Description</label>
        <textarea {...register('description', { required: 'Description is required' })}
          className="w-full border rounded-lg p-3 mb-4" rows="4" />

        <label className="block mb-2">Category</label>
        <select {...register('category', { required: true })}
          className="w-full border rounded-lg p-3 mb-4">
          <option value="">Select Category</option>
          <option value="Technology">Technology</option>
          <option value="Music">Music</option>
          <option value="Education">Education</option>
          <option value="Sports">Sports</option>
          <option value="Cultural">Cultural</option>
        </select>

        <label className="block mb-2">Date</label>
        <input type="date"
          {...register('date', { required: true })}
          className="w-full border rounded-lg p-3 mb-4" />

        <label className="block mb-2">Time</label>
        <input {...register('time', { required: true })}
          placeholder="10:00 AM"
          className="w-full border rounded-lg p-3 mb-4" />

        <label className="block mb-2">Location</label>
        <input {...register('location', { required: true })}
          className="w-full border rounded-lg p-3 mb-4" />

        <label className="block mb-2">Ticket Price (₹)</label>
        <input type="number" min="0"
          {...register('ticketPrice', { required: true, min: 0 })}
          className="w-full border rounded-lg p-3 mb-4" />

        <label className="block mb-2">Available Tickets</label>
        <input type="number" min="0"
          {...register('availableTickets', { required: true, min: 0 })}
          className="w-full border rounded-lg p-3 mb-4" />

        <input type="hidden" {...register('image')} />
        <label htmlFor="event-image" className="mb-2 flex items-center gap-2"><ImagePlus size={16} className="text-violet-300" />Event image (optional)</label>
        <input
          id="event-image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          {...imageFileInput}
          onChange={event => {
            imageFileInput.onChange(event)
            const file = event.target.files?.[0]
            setSelectedImage(file || null)
            setImagePreview(file ? URL.createObjectURL(file) : existingImage)
          }}
          className="w-full border rounded-lg p-3 mb-2 file:mr-4 file:rounded-lg file:border-0 file:bg-purple-50 file:px-4 file:py-2 file:font-semibold file:text-purple-800"
        />
        <p className="mb-4 text-sm text-slate-500">JPEG, PNG, or WebP; maximum size 5 MB.</p>
        {imagePreview && (
          <img
            src={imagePreview}
            alt="Event image preview"
            className="mb-5 max-h-64 w-full rounded-xl object-cover"
          />
        )}

        {message && <p className="text-red-600 mb-4">{message}</p>}

        <button disabled={loading} className="w-full rounded-xl bg-purple-700 py-3 font-semibold text-white transition hover:bg-purple-800 disabled:opacity-60">
          {loading ? 'Saving…' : editing ? 'Save changes' : 'Create event'}
        </button>
      </form>
    </div>
  )
}

export default CreateEvent