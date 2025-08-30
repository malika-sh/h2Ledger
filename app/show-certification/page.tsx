'use client';

import { useState, useEffect } from 'react';
import {
  FileText,
  ArrowLeft,
  Award,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { useWallet } from '@/contexts/WalletContext';
import { ContractService } from '@/lib/contractService';
import { getContractAddress } from '@/lib/config';

const CONTRACT_ADDRESS = getContractAddress();

export default function ShowCertificationPage() {
  const { account, isConnected, signer, provider } = useWallet();
  const [contractService, setContractService] =
    useState<ContractService | null>(null);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [certifications, setCertifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize contract service when wallet is connected
  useEffect(() => {
    if (isConnected && signer && provider) {
      const service = new ContractService(CONTRACT_ADDRESS, provider, signer);
      setContractService(service);
    }
  }, [isConnected, signer, provider]);

  // Load user roles and certifications when contract service is available
  useEffect(() => {
    const loadData = async () => {
      if (!contractService || !account) return;

      try {
        setIsLoading(true);
        setError(null);

        // Load user roles
        const roles = await contractService.getUserRoles(account);
        setUserRoles(roles);

        // Load certifications if user is a producer
        if (roles.includes('Producer')) {
          const certIds = await contractService.getProducerCertifications(
            account
          );
          const certs = [];

          for (const certId of certIds) {
            try {
              const cert = await contractService.getCertification(certId);
              certs.push(cert);
            } catch (err) {
              console.warn(`Error loading certification ${certId}:`, err);
            }
          }

          setCertifications(certs);
        }
      } catch (err) {
        console.error('Error loading data:', err);
        setError('Failed to load certification data');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [contractService, account]);

  const isProducer = userRoles.includes('Producer');

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Connect Your Wallet</h2>
          <p className="text-muted-foreground mb-4">
            Please connect your wallet to view your certifications.
          </p>
          <Link href="/">
            <Button>Go to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isProducer) {
    return (
      <div className="min-h-screen">
        {/* Header */}
        <header className="border-b border-border/50 backdrop-blur-sm bg-background/50">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <FileText className="w-8 h-8 text-primary" />
              <span className="text-2xl font-bold">
                <span className="text-primary">H2</span>
                <span className="text-white">Ledger</span>
                <span className="text-blue-400 ml-2">Certifications</span>
              </span>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 py-8">
          <Card className="glass-card border-border/50">
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
                <p className="text-muted-foreground mb-4">
                  Only Producer users can view their certifications.
                </p>
                <p className="text-sm text-muted-foreground mb-6">
                  Your current roles: {userRoles.join(', ') || 'None'}
                </p>
                <Link href="/dashboard">
                  <Button>Back to Dashboard</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A':
        return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'B':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'C':
        return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'D':
        return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
      default:
        return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-sm bg-background/50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center space-x-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <FileText className="w-8 h-8 text-primary" />
            <span className="text-2xl font-bold">
              <span className="text-primary">H2</span>
              <span className="text-white">Ledger</span>
              <span className="text-blue-400 ml-2">My Certifications</span>
            </span>
            <Badge className="bg-green-500/20 text-green-300 border-green-500/30 ml-auto">
              <Award className="w-3 h-3 mr-1" />
              Producer
            </Badge>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">My Certifications</h1>
          <p className="text-muted-foreground">
            View your Green Hydrogen Credit certifications and achievements
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <Card className="border-red-500/30 bg-red-500/10 mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <p className="text-red-300">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Certifications List */}
        {certifications.length === 0 ? (
          <Card className="glass-card border-border/50">
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <Award className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">
                  No Certifications Yet
                </h2>
                <p className="text-muted-foreground mb-4">
                  You don't have any certifications yet. Certifications are
                  issued by certifiers based on your credit holdings.
                </p>
                <p className="text-sm text-muted-foreground">
                  Continue building your Green Hydrogen Credit portfolio to
                  become eligible for certification.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {certifications.map((cert) => (
              <Card key={cert.id} className="glass-card border-border/50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center space-x-2">
                      <Award className="w-5 h-5 text-primary" />
                      <span>Certification #{cert.id}</span>
                    </CardTitle>
                    <div className="flex items-center space-x-2">
                      <Badge className={getGradeColor(cert.grade)}>
                        <Award className="w-3 h-3 mr-1" />
                        Grade {cert.grade}
                      </Badge>
                      {cert.isActive ? (
                        <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Active
                        </Badge>
                      ) : (
                        <Badge className="bg-red-500/20 text-red-300 border-red-500/30">
                          <AlertCircle className="w-3 h-3 mr-1" />
                          Revoked
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Total Credits
                      </p>
                      <p className="text-lg font-bold text-primary">
                        {Number(cert.totalCredits).toLocaleString()} GHC
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Issuance Date
                      </p>
                      <p className="text-sm">
                        {formatDate(Number(cert.issuanceDate))}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Certifier</p>
                      <p className="font-mono text-sm">{cert.certifier}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Certification ID
                      </p>
                      <p className="font-mono text-sm">#{cert.id}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-2">
                      Description
                    </p>
                    <p className="text-sm bg-muted/20 p-3 rounded-lg">
                      {cert.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
