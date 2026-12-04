import { Link } from 'react-router-dom'
import { Note } from '../components/Icons.jsx'

export default function NotFound() {
  return (
    <div className="page">
      <div className="empty" style={{ paddingTop: 100 }}>
        <Note />
        <b>Sahifa topilmadi</b>
        <p>Bu manzil mavjud emas yoki o'chirilgan.</p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: 8 }}>Bosh sahifaga</Link>
      </div>
    </div>
  )
}
