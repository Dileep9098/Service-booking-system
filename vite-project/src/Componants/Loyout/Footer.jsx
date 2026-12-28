import React from 'react'

export default function Footer() {
  return (
    <>
        
            <footer className="site-footer">
                <div className="container footer-grid">
                    <div className="footer-brand">
                        <a className="brand" href="#">
                            <span className="brand-mark">
                                <i data-lucide="home" />
                            </span>
                            <span>
                                Local<span>Nest</span>
                            </span>
                        </a>
                        <p>Trusted local professionals for all your home service needs.</p>
                        <div className="social-links">
                            <a href="#" aria-label="Instagram">
                                <i data-lucide="instagram" />
                            </a>
                            <a href="#" aria-label="Facebook">
                                <i data-lucide="facebook" />
                            </a>
                            <a href="#" aria-label="YouTube">
                                <i data-lucide="youtube" />
                            </a>
                        </div>
                    </div>
                    <div>
                        <h3>Company</h3>
                        <a href="#">About us</a>
                        <a href="#">Careers</a>
                        <a href="#">Partner with us</a>
                        <a href="#">Blog</a>
                    </div>
                    <div>
                        <h3>For customers</h3>
                        <a href="#categories">Book a service</a>
                        <a href="#how-it-works">How it works</a>
                        <a href="#faq">Help centre</a>
                        <a href="#">My bookings</a>
                    </div>
                    <div>
                        <h3>Popular services</h3>
                        <a href="#">Home cleaning</a>
                        <a href="#">AC repair</a>
                        <a href="#">Salon at home</a>
                        <a href="#">Electrician</a>
                    </div>
                    <div className="footer-contact">
                        <h3>Contact us</h3>
                        <a href="tel:+919876543210">
                            <i data-lucide="phone" /> +91 98765 43210
                        </a>
                        <a href="mailto:hello@localnest.in">
                            <i data-lucide="mail" /> hello@localnest.in
                        </a>
                        <span>
                            <i data-lucide="clock-3" /> 7 days, 8 AM – 10 PM
                        </span>
                    </div>
                </div>
                <div className="container footer-bottom">
                    <span>© 2026 LocalNest. All rights reserved.</span>
                    <div>
                        <a href="#">Privacy</a>
                        <a href="#">Terms</a>
                    </div>
                </div>
            </footer>
    </>
  )
}
