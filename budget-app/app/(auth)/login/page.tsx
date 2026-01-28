'use client'

import { useState } from 'react'
import { 
  IonPage, 
  IonContent, 
  IonCard, 
  IonCardContent, 
  IonCardHeader, 
  IonCardSubtitle, 
  IonCardTitle,
  IonList,
  IonItem,
  IonInput,
  IonButton
} from '@ionic/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { ClientOnly } from '@/components/ClientOnly'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      toast.success('Successfully signed in!')
      router.push('/dashboard')
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to sign in. Please check your credentials.'
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <ClientOnly>
      <IonPage>
        <IonContent className="ion-padding">
          <IonCard className="login-card">
            <IonCardHeader>
              <IonCardTitle>Sign in to your account</IonCardTitle>
              <IonCardSubtitle>
                Or{' '}
                <Link href="/signup" className="font-medium text-blue-600 hover:text-blue-500">
                  create a new account
                </Link>
              </IonCardSubtitle>
            </IonCardHeader>
            
            <IonCardContent>
              <form onSubmit={handleLogin}>
                <IonList className="ion-no-padding ion-margin-bottom">
                  <IonItem>
                    <IonInput
                      label="Email address"
                      labelPlacement="floating"
                      id="email"
                      name="email"
                      type="email"
                      autocomplete="email"
                      required
                      value={email}
                      onIonInput={(e) => setEmail(e.detail.value!)}
                      placeholder="you@example.com"
                    />
                  </IonItem>
                  <IonItem>
                    <IonInput
                      label="Password"
                      labelPlacement="floating"
                      id="password"
                      name="password"
                      type="password"
                      autocomplete="current-password"
                      required
                      value={password}
                      onIonInput={(e) => setPassword(e.detail.value!)}
                      placeholder="••••••••"
                    />
                  </IonItem>
                </IonList>
                
                <div className="ion-text-center ion-margin-bottom">
                  <Link
                    href="/forgot-password"
                    className="text-sm font-medium text-blue-600 hover:text-blue-500"
                  >
                    Forgot your password?
                  </Link>
                </div>
                
                <IonButton
                  type="submit"
                  fill="solid"
                  expand="full"
                  disabled={isLoading}
                  className="ion-margin-bottom"
                >
                  {isLoading ? 'Signing in...' : 'Sign in'}
                </IonButton>
                
                <IonButton
                  type="button"
                  fill="outline"
                  expand="full"
                  disabled={isLoading}
                  onClick={() => router.push('/signup')}
                >
                  Create an account
                </IonButton>
              </form>
            </IonCardContent>
          </IonCard>
        </IonContent>
      </IonPage>
    </ClientOnly>
  )
}