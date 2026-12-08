import './App.css'
import ParcelCard from './components/ParcelCard'

function App() {
  return (
    <main className="scaffold">
      <p className="eyebrow">Courier booking and tracking</p>
      <h1>SwiftParcel</h1>
      <p className="intro-copy">
        ParcelCard is our first reusable UI component. It receives parcel data
        through props and leaves API work to the page that uses it.
      </p>
      <ParcelCard
        trackingId="SP-20261208-4812"
        destinationCity="Ahmedabad"
        weightKg={2}
        serviceType="express"
        status="booked"
        charge={135}
        onCancel={(id) => window.alert(`Cancel callback received: ${id}`)}
      />
    </main>
  )
}

export default App
