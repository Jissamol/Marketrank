'use client';

// In src/components/ui/etheral-shadow.tsx
import React, { useRef, useId, useEffect } from 'react';
import type { CSSProperties } from 'react'; // Add 'type' here

import { animate, useMotionValue } from 'framer-motion';
import type { AnimationPlaybackControls } from 'framer-motion'; // Add 'type' here

interface ResponsiveImage {
    src: string;
    alt?: string;
    srcSet?: string;
}

interface AnimationConfig {
    preview?: boolean;
    scale: number;
    speed: number;
}

interface NoiseConfig {
    opacity: number;
    scale: number;
}

interface ShadowOverlayProps {
    type?: 'preset' | 'custom';
    presetIndex?: number;
    customImage?: ResponsiveImage;
    sizing?: 'fill' | 'stretch';
    color?: string;
    animation?: AnimationConfig;
    noise?: NoiseConfig;
    style?: CSSProperties;
    className?: string;
    children?: React.ReactNode;
}

function mapRange(value: number, fromLow: number, fromHigh: number, toLow: number, toHigh: number): number {
    if (fromLow === fromHigh) return toLow;
    return toLow + ((value - fromLow) / (fromHigh - fromLow)) * (toHigh - toLow);
}

const useInstanceId = (): string => {
    const id = useId();
    return `shadowoverlay-${id.replace(/:/g, "")}`;
};

export function EtherealShadow({
    sizing = 'fill',
    color = 'rgba(79, 70, 229, 0.15)', 
    animation,
    noise,
    style,
    className,
    children
}: ShadowOverlayProps) {
    const id = useInstanceId();
    const animationEnabled = animation && animation.scale > 0;
    const feColorMatrixRef = useRef<SVGFEColorMatrixElement>(null);
    const hueRotateMotionValue = useMotionValue(180);
    const hueRotateAnimation = useRef<AnimationPlaybackControls | null>(null);

    const displacementScale = animation ? mapRange(animation.scale, 1, 100, 20, 100) : 0;
    const animationDuration = animation ? mapRange(animation.speed, 1, 100, 1000, 50) : 1;

    useEffect(() => {
        if (feColorMatrixRef.current && animationEnabled) {
            if (hueRotateAnimation.current) hueRotateAnimation.current.stop();
            hueRotateMotionValue.set(0);
            hueRotateAnimation.current = animate(hueRotateMotionValue, 360, {
                duration: animationDuration / 25,
                repeat: Infinity,
                ease: "linear",
                onUpdate: (value) => {
                    if (feColorMatrixRef.current) feColorMatrixRef.current.setAttribute("values", String(value));
                }
            });
            return () => hueRotateAnimation.current?.stop();
        }
    }, [animationEnabled, animationDuration, hueRotateMotionValue]);

    return (
        <div className={`relative w-full min-h-screen overflow-hidden ${className}`} style={style}>
            <div
                style={{
                    position: "absolute",
                    inset: -displacementScale,
                    filter: animationEnabled ? `url(#${id}) blur(60px)` : "none",
                    zIndex: 0
                }}
            >
                {animationEnabled && (
                    <svg style={{ position: "absolute", width: 0, height: 0 }}>
                        <defs>
                            <filter id={id}>
                                <feTurbulence result="undulation" numOctaves="2" baseFrequency="0.001,0.004" type="turbulence" />
                                <feColorMatrix ref={feColorMatrixRef} in="undulation" type="hueRotate" values="180" />
                                <feColorMatrix in="dist" result="circulation" type="matrix" values="4 0 0 0 1  4 0 0 0 1  4 0 0 0 1  1 0 0 0 0" />
                                <feDisplacementMap in="SourceGraphic" in2="circulation" scale={displacementScale} result="dist" />
                                <feDisplacementMap in="dist" in2="undulation" scale={displacementScale} result="output" />
                            </filter>
                        </defs>
                    </svg>
                )}
                <div
                    style={{
                        backgroundColor: color,
                        maskImage: `url('https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2070&auto=format&fit=crop')`,
                        maskSize: sizing === "stretch" ? "100% 100%" : "cover",
                        maskRepeat: "no-repeat",
                        maskPosition: "center",
                        width: "100%",
                        height: "100%"
                    }}
                />
            </div>

            {noise && noise.opacity > 0 && (
                <div
                    style={{
                        position: "absolute",
                        inset: 0,
                        backgroundImage: `url("https://www.transparenttextures.com/patterns/carbon-fibre.png")`,
                        backgroundSize: `${noise.scale * 100}px`,
                        opacity: noise.opacity / 10,
                        pointerEvents: 'none',
                        zIndex: 1
                    }}
                />
            )}
            
            <div className="relative z-10 w-full h-full">
                {children}
            </div>
        </div>
    );
}