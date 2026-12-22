// import { Route, Routes } from 'react-router-dom'
// import Home from './components/Home'
// import About from './components/About'
// import Contact from './components/Contact'
import Navbar from './components/Navbar'
// import User from './components/User'
// import Dashboard from './pages/Dashboard'
// import Settings from './pages/Settings'
// import Profile from './pages/Profile'
// import ProtectedRoute from './pages/ProtectedRoute'
import {ErrorBoundary} from "react-error-boundary"

// import  {Suspense,lazy} from 'react';
import ErrorFallback from './components/ErrorFallback';
import BuggyComponent from './components/ErrorFallback';


// const Home = lazy(()=>import("./components/Home"))
// const About = lazy(()=>import("./components/About"))
// const Contact = lazy(()=>import("./components/Contact"))


function App() {

  const handleReset=()=>{
    window.location.reload()
  }

  return (
    <>
      <Navbar />
      {/* <Routes> */}
        {/* <Route path='/' element={<Home />} />
        <Route path='/about' element={<About />} />
        <Route path='/contact' element={<Contact />} />
        <Route path='/user/:id' element={<User />} />
        <Route path ='/dashboard' element={
          <ProtectedRoute>
             <Dashboard/>
          </ProtectedRoute>
        }>
          <Route path='profile' element={<Profile/>}/>
          <Route path='settings' element={<Settings/>}/>
        </Route> */}
        <ErrorBoundary FallbackComponent={ErrorFallback} onReset={handleReset}>
          <BuggyComponent/>

        </ErrorBoundary>
      {/* </Routes> */}
    </>
  )
}

// export default App

// //Applying lazy loading
// function App(){
//   return(
//     <>
//       <Suspense fallback={<h2>Loading....</h2>}>
//         <Routes>
//           <Route path='/' element={<Home />} />
//           <Route path='/about' element={<About />} />
//           <Route path='/contact' element={<Contact />} />
//         </Routes>
//       </Suspense>
//     </>
//   )
// }

export default App