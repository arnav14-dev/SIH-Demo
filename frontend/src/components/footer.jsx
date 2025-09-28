import React from 'react'
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faFacebook,
    faTwitter,
    faInstagram,
    faYoutube,
  } from "@fortawesome/free-brands-svg-icons";
import { useLanguage } from "../stores/useLanguage";

const translations = {
  Eng: {
    quickLinks: "Quick Links",
    home: "Home",
    marketplace: "Marketplace",
    community: "Community",
    weatherIrrigation: "Weather & Irrigation",
    pestDisease: "Pest & Disease Scan",
    governmentSchemes: "Government Schemes",
    contactSupport: "Contact & Support",
    helpCenter: "Help Center",
    whatsappSupport: "WhatsApp Support",
    email: "Email: support@360agri.com",
    call: "Call: 1234-5678-90",
    connectWithUs: "Connect With Us",
    allRightsReserved: "All rights reserved."
  },
  Mar: {
    quickLinks: "द्रुत लिंक",
    home: "मुख्यपृष्ठ",
    marketplace: "बाजारपेठ",
    community: "समुदाय",
    weatherIrrigation: "हवामान आणि सिंचन",
    pestDisease: "किडी आणि रोग स्कॅन",
    governmentSchemes: "सरकारी योजना",
    contactSupport: "संपर्क आणि सहाय्य",
    helpCenter: "सहाय्य केंद्र",
    whatsappSupport: "व्हाट्सअॅप सहाय्य",
    email: "ईमेल: support@360agri.com",
    call: "कॉल: 1234-5678-90",
    connectWithUs: "आमच्याशी जुडा",
    allRightsReserved: "सर्व हक्क राखीव आहेत."
  }
};

export const Footer = () => {
  const { language } = useLanguage();
  const t = translations[language] || translations.Eng;

  return (
    <footer>
        <div className="footer-content">
          <div className="footer-section">
            <h4>{t.quickLinks}</h4>
            <ul>
              <li>
                <a href="#">{t.home}</a>
              </li>
              <li>
                <a href="#">{t.marketplace}</a>
              </li>
              <li>
                <a href="#">{t.community}</a>
              </li>
              <li>
                <a href="#">{t.weatherIrrigation}</a>
              </li>
              <li>
                <a href="#">{t.pestDisease}</a>
              </li>
              <li>
                <a href="#">{t.governmentSchemes}</a>
              </li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>{t.contactSupport}</h4>
            <ul>
              <li>
                <a href="#">{t.helpCenter}</a>
              </li>
              <li>
                <a href="#">{t.whatsappSupport}</a>
              </li>
              <li>
                <a href="#">{t.email}</a>
              </li>
              <li>
                <a href="#">{t.call}</a>
              </li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>{t.connectWithUs}</h4>
            <div className="social-links">
              <a href="#">
                <FontAwesomeIcon icon={faFacebook} />
              </a>
              <a href="#">
                <FontAwesomeIcon icon={faTwitter} />
              </a>
              <a href="#">
                <FontAwesomeIcon icon={faInstagram} />
              </a>
              <a href="#">
                <FontAwesomeIcon icon={faYoutube} />
              </a>
            </div>
          </div>
        </div>
        <div className="Homepage-footer-bottom">
          <p>&copy; {new Date().getFullYear()} 360° Agri Platform. {t.allRightsReserved}</p>
        </div>
      </footer>
  )
}
