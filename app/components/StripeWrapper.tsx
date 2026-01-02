'use client'

import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import {ReactNode} from 'react';


const stripePromise = loadStripe(
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY as string
);

export function StripeWrapper({children}: {children: ReactNode}){
    if(!stripePromise){
        console.error('Stripe publishable key is missing')
    }
    return <Elements stripe={stripePromise}>{children}</Elements>
}