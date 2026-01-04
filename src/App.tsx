import './App.css'
import { PrimeReactProvider} from 'primereact/api'
import HomePage from './home/homePage'
import "primereact/resources/themes/md-dark-indigo/theme.css";  //theme
import "primereact/resources/primereact.min.css";                  //core css
import "primeicons/primeicons.css";
import 'primeflex/primeflex.css';

function App() {
  return (
      <PrimeReactProvider >
        <HomePage />
      </PrimeReactProvider>
  )
}

export default App
