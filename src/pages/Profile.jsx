import { useContext, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import {
  FaArrowRightFromBracket,
  FaCamera,
  FaCircleCheck,
  FaEnvelope,
  FaHandshake,
  FaPhone,
  FaUser,
} from 'react-icons/fa6'
import { storeContext } from '../context/storeContext'
import Spinner from '../layout/Spinner'
import SignoutDialog from '../components/SignoutDialog'
import { getEmail, getInitials, getProfileImageUrl } from '../utils/user'

function Profile() {
  const { apiUrl, token, promises, setProfile: setSharedProfile } = useContext(storeContext)

  const [profileImage, setProfileImage] = useState(null)
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [profile, setProfile] = useState(null)
  const [showSignout, setShowSignout] = useState(false)
  const [fullName, setFullName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [bio, setBio] = useState('')
  const [isFetching, setIsFetching] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  const userEmail = getEmail(token)

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview)
    }
  }, [imagePreview])

  useEffect(() => {
    async function getProfile() {
      try {
        const response = await fetch(`${apiUrl}/profile/single`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        })
        const data = await response.json()

        if (response.ok) {
          const fetchedProfile = data.profile
          const fetchedImageUrl = getProfileImageUrl(fetchedProfile, apiUrl)
          const profileWithImage = { ...fetchedProfile, profileImageUrl: fetchedImageUrl }
          setProfile(profileWithImage)
          setSharedProfile(profileWithImage)
          setProfileImage(fetchedImageUrl)
          setFullName(fetchedProfile?.fullName || '')
          setPhoneNumber(fetchedProfile?.phoneNumber || '')
          setBio(fetchedProfile?.bio || '')
        } else {
          toast.error(data.message || 'Could not load your profile')
        }
      } catch (error) {
        console.log(error)
        toast.error('Unable to reach the server. Please try again.')
      } finally {
        setIsFetching(false)
      }
    }

    if (token) getProfile()
  }, [apiUrl, token, setSharedProfile])

  async function handleSubmit(e) {
    e.preventDefault()

    if (!fullName.trim()) {
      toast.error('Full name is required')
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch(`${apiUrl}/profile/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phoneNumber: phoneNumber.trim(),
          bio: bio.trim(),
        }),
      })
      const data = await response.json().catch(() => null)

      if (!response.ok) {
        toast.error(data?.message || data?.error || 'Could not update your profile')
        return
      }

      const updatedProfile = {
        ...profile,
        ...data?.profile,
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim(),
        bio: bio.trim(),
      }
      setProfile(updatedProfile)
      setSharedProfile(updatedProfile)
      toast.success(data?.message || 'Profile updated successfully')
    } catch (error) {
      console.log(error)
      toast.error('Unable to reach the server. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  async function uploadImage() {
    if (!selectedImage) {
      toast.error('Please choose an image to upload')
      return
    }

    try {
      setIsSaving(true)
      const sendImage = async (fieldName) => {
        const formData = new FormData()
        formData.append(fieldName, selectedImage)
        const uploadResponse = await fetch(`${apiUrl}/profile/upload`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        })
        const responseData = await uploadResponse.json().catch(() => null)
        return { response: uploadResponse, data: responseData }
      }

      // Backends commonly name this field either "image" or "profileImage".
      // Retry with the alternate name only when Multer explicitly rejects the field.
      let { response, data } = await sendImage('image')
      const uploadError = `${data?.message || ''} ${data?.error || ''}`
      if (!response.ok && /unexpected field/i.test(uploadError)) {
        ;({ response, data } = await sendImage('profileImage'))
      }

      if (!response.ok) {
        toast.error(data?.message || data?.error || `Upload failed (${response.status}).`)
        return
      }

      let uploadedProfile = data?.profile || profile
      let uploadedImageUrl = getProfileImageUrl(data?.profile || data, apiUrl)

      if (!uploadedImageUrl) {
        const profileResponse = await fetch(`${apiUrl}/profile/single`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const profileData = await profileResponse.json().catch(() => null)
        if (!profileResponse.ok) {
          throw new Error(
            profileData?.message || `Could not reload your profile (${profileResponse.status}).`,
          )
        }
        uploadedProfile = profileData?.profile || uploadedProfile
        uploadedImageUrl = getProfileImageUrl(uploadedProfile, apiUrl)
      }

      if (!uploadedImageUrl) {
        throw new Error('The upload completed, but the server did not return a profile image.')
      }

      const profileWithImage = { ...uploadedProfile, profileImageUrl: uploadedImageUrl }
      setProfileImage(uploadedImageUrl)
      setProfile(profileWithImage)
      setSharedProfile(profileWithImage)
      setSelectedImage(null)
      setImagePreview(null)
      toast.success(data?.message || 'Profile image uploaded successfully')
    } catch (error) {
      console.log(error);
      const message =
        error instanceof TypeError
          ? `Unable to reach the profile server at ${apiUrl}. Check that the backend is running.`
          : error.message || 'Unable to upload your profile image. Please try again.'
      toast.error(message)
    } finally {
      setIsSaving(false);
    }
  }

  const displayName = profile?.fullName || 'Your name'
  const initials = getInitials(profile?.fullName, userEmail)
  const imageUrl = imagePreview || profileImage

  if (isFetching) return <Spinner text="Loading your profile..." />

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-paper">
      {showSignout && (
        <SignoutDialog
          onCancel={() => setShowSignout(false)}
          onSignedOut={() => setShowSignout(false)}
        />
      )}

      {/* Header banner */}
      <section className="relative h-32 overflow-hidden bg-linear-to-br from-ink-900 via-ink-800 to-brand-900 sm:h-40">
        <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-32 h-72 w-72 rounded-full bg-brand-500/25 blur-3xl sm:h-96 sm:w-96" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-48 h-72 w-72 rounded-full bg-accent-600/15 blur-3xl" />
      </section>

      <div className="relative z-10 mx-auto -mt-16 max-w-5xl px-4 pb-14 sm:-mt-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Profile card */}
          <aside className="relative overflow-hidden rounded-3xl bg-linear-to-br from-white via-white to-brand-50/60 p-6 text-center shadow-xl shadow-ink-900/5 ring-1 ring-gray-200/80 lg:self-start">
            <div aria-hidden="true" className="pointer-events-none absolute -right-14 -top-16 h-40 w-40 rounded-full bg-brand-300/20 blur-3xl" />
            <div aria-hidden="true" className="absolute inset-x-8 top-0 h-1 rounded-b-full bg-linear-to-r from-brand-300 via-brand-600 to-accent-400" />
            <div className="relative">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-700 shadow-sm">
              <FaCircleCheck aria-hidden="true" />
              Promise keeper
            </p>
            <div className="relative mx-auto h-24 w-24 rounded-full bg-linear-to-br from-brand-300 via-brand-500 to-accent-400 p-1 shadow-lg shadow-brand-900/20 sm:h-28 sm:w-28">
              <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-brand-400 to-brand-700 text-3xl font-bold text-white ring-4 ring-white sm:text-4xl">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={`${displayName}'s profile`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials || <FaUser aria-hidden="true" />
                )}
              </div>
              <label
                htmlFor="profileImage"
                className="absolute bottom-0 right-0 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-linear-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-900/30 ring-2 ring-white transition-all hover:scale-110 focus-within:ring-2 focus-within:ring-brand-500 focus-within:ring-offset-2"
                title={selectedImage ? 'Choose a different photo' : 'Add a profile photo'}
              >
                <FaCamera aria-hidden="true" />
                <span className="sr-only">
                  {selectedImage ? 'Choose a different profile photo' : 'Add a profile photo'}
                </span>
              </label>
              <input
                id="profileImage"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const image = e.target.files?.[0] || null
                  setSelectedImage(image)
                  setImagePreview(image ? URL.createObjectURL(image) : null)
                  e.target.value = ''
                }}
                className="sr-only"
              />
            </div>
            <p className="mt-3 text-xs text-gray-500">
              {selectedImage ? selectedImage.name : 'Add or change your profile photo'}
            </p>
            {selectedImage && (
              <button
                type="button"
                disabled={isSaving}
                onClick={uploadImage}
                className="mt-3 w-full rounded-xl bg-linear-to-r from-brand-600 to-brand-500 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-900/15 transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? 'Uploading...' : 'Upload photo'}
              </button>
            )}
            <h1 className="mt-4 text-xl font-bold text-gray-900 sm:text-2xl">
              {displayName}
            </h1>
            <a
              href={userEmail ? `mailto:${userEmail}` : undefined}
              className="mt-1 block break-all text-sm text-brand-600 hover:text-brand-500 hover:underline"
            >
              {userEmail}
            </a>

            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-brand-100 bg-white/80 p-3 text-left shadow-sm">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-brand-500 to-brand-700 text-white shadow-md shadow-brand-900/15">
                <FaHandshake aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-2xl font-extrabold leading-none text-gray-900">
                  {promises.length}
                </span>
                <span className="mt-1 block text-xs font-medium text-gray-500">
                  {promises.length === 1 ? "promise tracked" : "promises tracked"}
                </span>
              </span>
              <span className="rounded-full bg-kept-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-kept-800">
                Active
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowSignout(true)}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-broken-200 bg-white py-2.5 text-sm font-semibold text-broken-600 transition-all hover:border-broken-300 hover:bg-broken-50"
            >
              <FaArrowRightFromBracket aria-hidden="true" />
              Sign out
            </button>
            </div>
          </aside>

          {/* Edit form */}
          <section className="relative overflow-hidden rounded-3xl bg-white p-6 shadow-lg shadow-ink-900/5 ring-1 ring-gray-200/80 sm:p-8 lg:col-span-2">
            <div aria-hidden="true" className="absolute inset-x-8 top-0 h-1 rounded-b-full bg-linear-to-r from-brand-300 via-brand-600 to-transparent" />
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                <FaUser aria-hidden="true" />
              </span>
              <div>
                <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-700 ring-1 ring-brand-100">
                  Your account
                </span>
                <h2 className="mt-2 text-lg font-bold tracking-tight text-gray-900 sm:text-xl">
                  Profile details
                </h2>
              </div>
            </div>
            <p className="mt-1 text-sm text-gray-500">
              Update your name, contact number, and bio in PromiseApp.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="fullName"
                  className="block text-sm font-medium text-gray-700"
                >
                  Full name
                </label>
                <div className="relative mt-1">
                  <FaUser
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    aria-hidden="true"
                  />
                  <input
                    id="fullName"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ada Okafor"
                    className="w-full rounded-xl border border-gray-200 bg-paper/50 py-3 pl-10 pr-3 text-gray-900 placeholder-gray-400 transition-shadow focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <span className="block text-sm font-medium text-gray-700">
                    Email
                  </span>
                  <p className="mt-1 flex items-center gap-2 rounded-xl border border-gray-200/70 bg-paper px-3 py-3 text-sm text-gray-600">
                    <FaEnvelope
                      className="shrink-0 text-gray-400"
                      aria-hidden="true"
                    />
                    {userEmail ? (
                      <a
                        href={`mailto:${userEmail}`}
                        className="truncate hover:text-brand-600 hover:underline"
                      >
                        {userEmail}
                      </a>
                    ) : (
                      <span className="truncate">—</span>
                    )}
                  </p>
                </div>
                <div>
                  <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700">
                    Phone number
                  </label>
                  <div className="relative mt-1">
                    <FaPhone
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      aria-hidden="true"
                    />
                    <input
                      id="phoneNumber"
                      name="phoneNumber"
                      type="tel"
                      autoComplete="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="Add your phone number"
                      className="w-full rounded-xl border border-gray-200 bg-paper/50 py-3 pl-10 pr-3 text-gray-900 placeholder-gray-400 transition-shadow focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="bio" className="block text-sm font-medium text-gray-700">
                  Bio
                </label>
                <textarea
                  id="bio"
                  name="bio"
                  rows={4}
                  maxLength={500}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell people a little about yourself"
                  className="mt-1 w-full resize-y rounded-xl border border-gray-200 bg-paper/50 px-3 py-3 text-gray-900 placeholder-gray-400 transition-shadow focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                />
                <p className="mt-1 text-right text-xs text-gray-500">{bio.length}/500</p>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full rounded-xl bg-linear-to-r from-brand-600 to-brand-500 px-6 py-3 font-bold text-white shadow-lg shadow-brand-900/20 transition-all hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {isSaving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}

export default Profile
