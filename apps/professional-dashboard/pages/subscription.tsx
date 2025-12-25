import { useEffect, useState } from 'react';
import { Container, Paper, Title, Text, Button, Group, Stack, Badge, Card, Grid, Loader, Alert } from '@mantine/core';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/router';

interface SubscriptionPlan {
  id: string;
  name: string;
  duration: number; // in months
  price: number;
  discount: number; // percentage
  features: string[];
  recommended?: boolean;
}

interface UserSubscription {
  id: string;
  planId: string;
  status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
  startDate: string;
  endDate: string;
  autoRenew: boolean;
  paymentMethod: 'WAVE' | 'ORANGE_MONEY' | 'FREE_MONEY';
}

const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'plan_3_months',
    name: 'Plan 3 Mois',
    duration: 3,
    price: 45000,
    discount: 5,
    features: [
      '✓ Gestion des commandes',
      '✓ Suivi des livraisons',
      '✓ Analytics basiques',
      '✓ Support email',
    ],
  },
  {
    id: 'plan_6_months',
    name: 'Plan 6 Mois',
    duration: 6,
    price: 90000,
    discount: 10,
    features: [
      '✓ Tout du plan 3 mois',
      '✓ Analytics avancées',
      '✓ Gestion des stocks',
      '✓ Support prioritaire',
      '✓ Rapports personnalisés',
    ],
    recommended: true,
  },
  {
    id: 'plan_12_months',
    name: 'Plan 12 Mois',
    duration: 12,
    price: 180000,
    discount: 20,
    features: [
      '✓ Tout du plan 6 mois',
      '✓ API accès',
      '✓ Intégrations personnalisées',
      '✓ Gestionnaire de compte dédié',
      '✓ Formation gratuite',
    ],
  },
];

export default function SubscriptionPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [processingPayment, setProcessingPayment] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    fetchSubscription();
  }, [user]);

  const fetchSubscription = async () => {
    try {
      setLoading(true);
      // Mock data - replace with API call
      const mockSubscription: UserSubscription = {
        id: 'sub_001',
        planId: 'plan_6_months',
        status: 'ACTIVE',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
        autoRenew: true,
        paymentMethod: 'WAVE',
      };

      setSubscription(mockSubscription);
    } catch (error) {
      console.error('Fetch subscription error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (planId: string) => {
    try {
      setProcessingPayment(true);

      const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId);
      if (!plan) return;

      // In production, integrate with Wave/Orange Money API
      const response = await fetch('/api/payments/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId,
          amount: plan.price,
          paymentMethod: 'WAVE', // Default to Wave
        }),
      });

      if (!response.ok) throw new Error('Payment initiation failed');

      const data = await response.json();
      // Redirect to payment gateway
      window.location.href = data.paymentUrl;
    } catch (error) {
      console.error('Subscribe error:', error);
      alert('Erreur lors du traitement du paiement');
    } finally {
      setProcessingPayment(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!subscription) return;

    if (
      confirm(
        'Êtes-vous sûr de vouloir annuler votre abonnement? Vous perdrez accès aux services.'
      )
    ) {
      try {
        const response = await fetch(`/api/subscriptions/${subscription.id}/cancel`, {
          method: 'POST',
        });

        if (response.ok) {
          alert('Abonnement annulé');
          fetchSubscription();
        }
      } catch (error) {
        console.error('Cancel subscription error:', error);
      }
    }
  };

  if (loading) {
    return (
      <Container size="lg" py="xl">
        <Loader />
      </Container>
    );
  }

  const activePlan = subscription
    ? SUBSCRIPTION_PLANS.find((p) => p.id === subscription.planId)
    : null;

  return (
    <Container size="lg" py="xl">
      {/* Current subscription */}
      {subscription && subscription.status === 'ACTIVE' && (
        <Alert title="Abonnement actif" color="green" mb="xl">
          Votre abonnement {activePlan?.name} est actif jusqu'au{' '}
          {new Date(subscription.endDate).toLocaleDateString('fr-FR')}
        </Alert>
      )}

      {subscription && subscription.status === 'EXPIRED' && (
        <Alert title="Abonnement expiré" color="red" mb="xl">
          Votre abonnement a expiré. Veuillez renouveler pour continuer à utiliser nos services.
        </Alert>
      )}

      {/* Subscription plans */}
      <Title order={2} mb="lg">
        Plans d'abonnement
      </Title>

      <Grid>
        {SUBSCRIPTION_PLANS.map((plan) => (
          <Grid.Col key={plan.id} span={{ base: 12, sm: 6, md: 4 }}>
            <Card
              shadow="md"
              p="lg"
              radius="md"
              withBorder
              style={{
                borderColor: plan.recommended ? '#2ECC71' : undefined,
                borderWidth: plan.recommended ? 2 : 1,
              }}
            >
              {plan.recommended && (
                <Badge color="green" mb="md">
                  Recommandé
                </Badge>
              )}

              <Title order={3}>{plan.name}</Title>

              <Group justify="space-between" my="md">
                <div>
                  <Text size="sm" c="dimmed">
                    Prix mensuel
                  </Text>
                  <Text size="xl" fw={700}>
                    {(plan.price / plan.duration).toLocaleString('fr-FR')} FCFA
                  </Text>
                </div>
                <div>
                  <Badge color="blue">{plan.discount}% de réduction</Badge>
                </div>
              </Group>

              <Text size="sm" c="dimmed" mb="md">
                {plan.duration} mois - {plan.price.toLocaleString('fr-FR')} FCFA
              </Text>

              {/* Features */}
              <Stack gap="xs" mb="lg">
                {plan.features.map((feature, idx) => (
                  <Text key={idx} size="sm">
                    {feature}
                  </Text>
                ))}
              </Stack>

              {/* Action button */}
              {subscription && subscription.planId === plan.id ? (
                <Button fullWidth disabled>
                  Plan actuel
                </Button>
              ) : (
                <Button
                  fullWidth
                  color="green"
                  onClick={() => handleSubscribe(plan.id)}
                  loading={processingPayment}
                >
                  Souscrire
                </Button>
              )}
            </Card>
          </Grid.Col>
        ))}
      </Grid>

      {/* Subscription management */}
      {subscription && subscription.status === 'ACTIVE' && (
        <Paper p="lg" mt="xl" withBorder>
          <Title order={3} mb="md">
            Gestion de l'abonnement
          </Title>

          <Stack gap="md">
            <div>
              <Text size="sm" c="dimmed">
                Renouvellement automatique
              </Text>
              <Group>
                <Badge color={subscription.autoRenew ? 'green' : 'red'}>
                  {subscription.autoRenew ? 'Activé' : 'Désactivé'}
                </Badge>
                <Button
                  variant="light"
                  size="sm"
                  onClick={() => {
                    // Toggle auto-renew
                    fetch(`/api/subscriptions/${subscription.id}/auto-renew`, {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ autoRenew: !subscription.autoRenew }),
                    });
                  }}
                >
                  {subscription.autoRenew ? 'Désactiver' : 'Activer'}
                </Button>
              </Group>
            </div>

            <div>
              <Text size="sm" c="dimmed">
                Méthode de paiement
              </Text>
              <Badge>{subscription.paymentMethod}</Badge>
            </div>

            <Button
              color="red"
              variant="light"
              onClick={handleCancelSubscription}
            >
              Annuler l'abonnement
            </Button>
          </Stack>
        </Paper>
      )}

      {/* Payment methods info */}
      <Paper p="lg" mt="xl" withBorder>
        <Title order={3} mb="md">
          Méthodes de paiement acceptées
        </Title>

        <Grid>
          <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
            <Card withBorder p="md">
              <Text fw={700} mb="xs">
                🌊 Wave
              </Text>
              <Text size="sm" c="dimmed">
                Paiement mobile sécurisé
              </Text>
            </Card>
          </Grid.Col>

          <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
            <Card withBorder p="md">
              <Text fw={700} mb="xs">
                🟠 Orange Money
              </Text>
              <Text size="sm" c="dimmed">
                Service de portefeuille mobile
              </Text>
            </Card>
          </Grid.Col>

          <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
            <Card withBorder p="md">
              <Text fw={700} mb="xs">
                💳 Free Money
              </Text>
              <Text size="sm" c="dimmed">
                Paiement par carte bancaire
              </Text>
            </Card>
          </Grid.Col>
        </Grid>
      </Paper>
    </Container>
  );
}
