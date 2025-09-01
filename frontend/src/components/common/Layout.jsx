import React from 'react'
import Header from './Header'
import Footer from './Footer'
import ScrollToTop from '../ScrollToTop'

const Layout = ({children}) => {
  return (
    <>
    <Header/>
    <ScrollToTop />
    {children}
    <Footer/>
    </>
  )
}

export default Layout