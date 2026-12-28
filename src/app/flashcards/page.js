'use client';

import { useUser } from "@clerk/nextjs"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardActionArea, CardContent, Container, Grid, Typography } from "@mui/material"
import ResponsiveAppBar from "../components/ResponsiveAppBar";

export default function Flashcards() {
    const { isLoaded, isSignedIn, user } = useUser()
    const [flashcards, setFlashcards] = useState([])
    const router = useRouter()

    useEffect(() => {
        async function getFlashcards() {
          if (!user) return
          try {
            const response = await fetch('/api/flashcards')
            if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
            setFlashcards(await response.json())
          } catch (error) {
            console.error('Error loading flashcards:', error)
            alert('Could not load flashcards. Please try again.')
          }
        }
        getFlashcards()
      }, [user])

      if (!isLoaded || !isSignedIn) {
        return<></>
      }

      const handleCardClick = (id) => {
        router.push(`/flashcard?id=${encodeURIComponent(id)}`)
      }

      return (
      <Container maxWidth="100vw">
              <ResponsiveAppBar />
        <Grid container spacing={3} sx={{ mt: 12 }}>
      {flashcards.map((flashcard, index) => (
        <Grid item xs={12} sm={6} md={4} key={index}>
          <Card>
            <CardActionArea onClick={() => { handleCardClick(flashcard.name)}}>
              <CardContent>
                <Typography variant="h6">
                  {flashcard.name}
                </Typography>
              </CardContent>
            </CardActionArea>
          </Card>
        </Grid>
      ))}
    </Grid>
  </Container>
);
}