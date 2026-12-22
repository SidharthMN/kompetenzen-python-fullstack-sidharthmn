import { BrowserRouter, Route, Routes } from "react-router-dom"
import Register from "./components/Register"
import View from "./components/View"
import 'bootstrap-icons/font/bootstrap-icons.css';

function App() {

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Register/>}/>
        <Route path="/view" element={<View/>}/>
      </Routes>
    </BrowserRouter>    
  )
}

export default App
