'use client';

import { useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Box, Container, Paper, TextField, Typography, Button, Dialog, DialogTitle, DialogContent,
    DialogContentText, DialogActions, Grid, Card, CardActionArea, CardContent } from "@mui/material"
import Head from "next/head";
import ResponsiveAppBar from "../components/ResponsiveAppBar";

export default function Flashcard() {
    const { isLoaded, isSignedIn, user } = useUser()
    const [flashcards, setFlashcards] = useState([])
    const [flipped, setFlipped] = useState([])

    const searchParams = useSearchParams()
    const search = searchParams.get('id')

    useEffect(() => {
        async function getFlashcard() {
          if (!search || !user) return

          try {
            const response = await fetch(`/api/flashcards?name=${encodeURIComponent(search)}`)
            if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
            setFlashcards(await response.json())
          } catch (error) {
            console.error('Error loading flashcards:', error)
            alert('Could not load flashcards. Please try again.')
          }
        }
        getFlashcard()
      }, [search, user])

      const handleCardClick = (id) => {
        setFlipped((prev) => ({
          ...prev,
          [id]: !prev[id],
        }))
      }

      if (!isLoaded || !isSignedIn) {
        return<></>
      }

      return (
        <>
        <Head>
        <title>FlashcardAI</title>
        <meta name="description" content="Create flashcard from your text" />
      </Head>

      {/* ResponsiveAppBar for Navbar */}
      <ResponsiveAppBar />
        <Container maxWidth="100vw">
          <Grid container spacing={3} sx={{ mt: 8 }}>

          {flashcards.map((flashcard, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Card>
                  <CardActionArea onClick={() => {
                    handleCardClick(index)
                  }}>
                    <CardContent>
                      <Box sx={{
                        perspective: '1000px',
                        '& > div': {
                          transition: 'transform 0.6s',
                          transformStyle: 'preserve-3d',
                          position: 'relative',
                          width: '100%',
                          height: '200px',
                          boxShadow: '0 4px 8px 0 rgba(0,0,0, 0.2)',
                          transform: flipped[index]
                            ? 'rotateY(180deg)'
                            : 'rotateY(0deg)',
                        },
                        '& > div > div': {
                          position: 'absolute',
                          width: '100%',
                          height: '100%',
                          backfaceVisibility: 'hidden',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          padding: 2,
                          boxSizing: 'border-box',
                        },
                        '& > div > div:nth-of-type(2)': {
                          transform: 'rotateY(180deg)',
                        },
                      }}>
                        <div>
                          <div>
                            <Typography variant="h5" component="div">
                              {flashcard.front}
                            </Typography>
                          </div>
                          <div>
                            <Typography variant="h5" component="div">
                              {flashcard.back}
                            </Typography>
                          </div>
                        </div>
                      </Box>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            ))}

          </Grid>
        </Container>
        </>
    );
}