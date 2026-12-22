import React from 'react';

// Parafuso sextavado em zinco, atravessando a abertura. Repete as barras do logo.
const PASSO = 26;
const Parafuso = () => (
    <svg className="parafuso" viewBox="0 0 1600 300" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
        <defs>
            <linearGradient id="zinco" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#6d7890" /><stop offset=".16" stopColor="#e9edf4" />
                <stop offset=".3" stopColor="#fff" /><stop offset=".5" stopColor="#a9b3c5" />
                <stop offset=".8" stopColor="#4b556d" /><stop offset="1" stopColor="#252d45" />
            </linearGradient>
            <linearGradient id="face1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#8792a8" /><stop offset="1" stopColor="#c9d0dd" />
            </linearGradient>
            <linearGradient id="face2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#aeb7c8" />
            </linearGradient>
            <linearGradient id="face3" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#6a748c" /><stop offset="1" stopColor="#2c3550" />
            </linearGradient>
            <pattern id="rosca" width={PASSO} height="140" patternUnits="userSpaceOnUse" y="80">
                <path d={`M0 0 L9 0 L17 140 L8 140Z`} fill="#0b1536" opacity=".55" />
                <path d={`M9 0 L13 0 L21 140 L17 140Z`} fill="#fff" opacity=".5" />
            </pattern>
            <clipPath id="corpo"><path d="M-60 80H1010V220H-60Z" /></clipPath>
        </defs>
        <g className="parafuso-giro">
            <path d="M-60 86H1240V214H-60Z" fill="url(#zinco)" />
            <g clipPath="url(#corpo)">
                <path d="M-60 80H1010V220H-60Z" fill="url(#zinco)" />
                <rect className="rosca" x={-60 - PASSO} y="80" width={1080 + PASSO * 2} height="140" fill="url(#rosca)" />
            </g>
            <path d="M1010 80l16 6v128l-16 6Z" fill="#56617a" />
            <path d="M1226 34h26v232h-26Z" fill="url(#zinco)" />
            <path d="M1252 52 1268 30H1420L1440 52V92H1252Z" fill="url(#face1)" />
            <path d="M1252 92H1440V208H1252Z" fill="url(#face2)" />
            <path d="M1252 208H1440V248L1420 270H1268L1252 248Z" fill="url(#face3)" />
            <path d="M1252 92H1440M1252 208H1440" stroke="#fff" strokeOpacity=".7" strokeWidth="2" />
        </g>
    </svg>
);
export default Parafuso;
