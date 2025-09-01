import React from 'react';
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation,Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import SliderOneImg from "../../assets/images/banner-1.jpg";
import SliderTwoImg from "../../assets/images/banner-2.jpg";
import SliderThreeImg from "../../assets/images/banner-3.jpg";
import SliderFourImg from "../../assets/images/banner-4.jpg";

const Hero = () => {
  return (
    <section className="section-1">
      <Swiper
        modules={[Navigation,Autoplay]}
        navigation
         autoplay={{
          disableOnInteraction: false, // keeps autoplay after manual interaction
        }}
        spaceBetween={0}
        slidesPerView={1}
        breakpoints={{
          1024: {
            slidesPerView: 1,
            spaceBetween: 0,
          },
        }}
      >
        <SwiperSlide>
          <div
            className="content"
            style={{ backgroundImage: `url(${SliderOneImg})` }}
          ></div>
        </SwiperSlide>
        <SwiperSlide>
          <div
            className="content"
            style={{ backgroundImage: `url(${SliderTwoImg})` }}
          ></div>
        </SwiperSlide>
        <SwiperSlide>
          <div
            className="content"
            style={{ backgroundImage: `url(${SliderThreeImg})` }}
          ></div>
        </SwiperSlide>
        <SwiperSlide>
          <div
            className="content"
            style={{ backgroundImage: `url(${SliderFourImg})` }}
          ></div>
        </SwiperSlide>
      </Swiper>
    </section>
  );
};

export default Hero;
