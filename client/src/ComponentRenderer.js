import React from 'react';
import { Redirect, useParams } from 'react-router-dom';


import LoginPage from "pages/Login.js";
import SignupPage from "pages/Signup.js";
import PricingPage from "pages/Pricing.js";
import ExplorePage from "./components/ExploreCard.js";
import WishlistPage from "./components/Wishlist.js";
import ContactUsPage from "pages/ContactUs.js";
import blog from "./components/Blog.js"
import completePage from './components/CompleteExplore.js';
import ServicePage from './components/Service.js';
import BookingPage from './pages/Book.js';

// Routing happens here
export const components = {

  page: {
    service: {
      component:ServicePage
    },
    wishlist: {
      component: WishlistPage
    },
    explore: {
      component: ExplorePage
    },
    blog: {
      component: blog
    },
    price: {
      component: PricingPage
    },
    contact: {
      component: ContactUsPage
    },
    login: {
      component: LoginPage
    },
    signup: {
      component: SignupPage
    },
    info: {
      component: completePage
    },
    book: {
      component: BookingPage
    }
  }
}

// Maps with router with the component
export default () => {
  const { page, item } = useParams()

  if (page === "explore" && item != null) {
    const Component = components.page.info.component
    return <Component productId={item} />
  }

  const route = components.page[page]
  if (!route) return <Redirect to="/" />

  const Component = route.component
  return <Component />
}
