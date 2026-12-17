import { useNavigate } from 'react-router-dom'
import SignoutDialog from './SignoutDialog'

// Full page sign out confirmation for the /signout route
function Signout() {
  const navigate = useNavigate()

  // Go back if there is a page to go back to, otherwise go to the dashboard
  function handleCancel() {
    if (window.history.state?.idx > 0) navigate(-1)
    else navigate('/')
  }

  return <SignoutDialog asPage onCancel={handleCancel} />
}

export default Signout
