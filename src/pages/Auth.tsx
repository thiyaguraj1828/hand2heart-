import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Heart, User, Building2, Users, Eye, EyeOff, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/context/AuthContext';
import { AppRole } from '@/types/database';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

export default function Auth() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { signIn, signUp, isAuthenticated, role, isLoading } = useAuth();
  
  const initialMode = searchParams.get('mode') || 'login';
  const initialRole = (searchParams.get('role') as AppRole) || 'donor';
  
  const [mode, setMode] = useState<'login' | 'register'>(initialMode as 'login' | 'register');
  const [selectedRole, setSelectedRole] = useState<AppRole>(initialRole);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [orphanageName, setOrphanageName] = useState('');
  const [ngoName, setNgoName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [certificate, setCertificate] = useState<File | null>(null);

  useEffect(() => {
    if (isAuthenticated && role && !isLoading) {
      const redirectMap: Record<AppRole, string> = {
        donor: '/donor/dashboard',
        orphanage: '/orphanage/dashboard',
        ngo: '/ngo/dashboard',
        admin: '/admin/dashboard',
      };
      navigate(redirectMap[role] || '/');
    }
  }, [isAuthenticated, role, isLoading, navigate]);

  const uploadCertificate = async (file: File, userId: string): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('certificates')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('certificates')
        .getPublicUrl(fileName);

      return data.publicUrl;
    } catch (error) {
      console.error('Certificate upload error:', error);
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const { error } = await signIn(email, password);
        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            toast.error('Invalid email or password');
          } else {
            toast.error(error.message);
          }
        } else {
          toast.success('Welcome back!');
        }
      } else {
        if (password !== confirmPassword) {
          toast.error('Passwords do not match');
          setSubmitting(false);
          return;
        }

        if (password.length < 6) {
          toast.error('Password must be at least 6 characters');
          setSubmitting(false);
          return;
        }

        // Create a temp user ID for certificate upload path
        const tempUserId = crypto.randomUUID();
        let certificateUrl: string | null = null;

        if (certificate && (selectedRole === 'orphanage' || selectedRole === 'ngo')) {
          certificateUrl = await uploadCertificate(certificate, tempUserId);
        }

        const { error } = await signUp({
          role: selectedRole,
          email,
          password,
          mobileNumber,
          fullName: selectedRole === 'donor' ? fullName : undefined,
          orphanageName: selectedRole === 'orphanage' ? orphanageName : undefined,
          ngoName: selectedRole === 'ngo' ? ngoName : undefined,
          registrationNumber: selectedRole === 'ngo' ? registrationNumber : undefined,
          city: selectedRole !== 'donor' ? city : undefined,
          address: selectedRole !== 'donor' ? address : undefined,
          certificateUrl,
        });

        if (error) {
          if (error.message.includes('already registered')) {
            toast.error('This email is already registered. Please login instead.');
          } else {
            toast.error(error.message);
          }
        } else {
          if (selectedRole === 'orphanage' || selectedRole === 'ngo') {
            toast.success('Registration successful! Your account is pending verification.');
          } else {
            toast.success('Welcome to Hand2Heart!');
          }
        }
      }
    } catch (error) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const roleOptions = [
    { value: 'donor', label: 'Donor', icon: User },
    { value: 'orphanage', label: 'Orphanage', icon: Building2 },
    { value: 'ngo', label: 'NGO', icon: Users },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-mint">
            <Heart className="h-6 w-6 text-primary-foreground" fill="currentColor" />
          </div>
          <span className="text-2xl font-bold">
            Hand<span className="text-primary">2</span>Heart
          </span>
        </Link>

        <Card variant="elevated" className="animate-slide-up">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">
              {mode === 'login' ? 'Welcome Back' : 'Create Account'}
            </CardTitle>
            <CardDescription>
              {mode === 'login' 
                ? 'Sign in to continue your journey of giving'
                : 'Join Hand2Heart and start making a difference'
              }
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            {/* Role Selection */}
            <div className="mb-6">
              <Label className="text-sm mb-3 block">I am a</Label>
              <div className="grid grid-cols-3 gap-2">
                {roleOptions.map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    variant={selectedRole === option.value ? 'default' : 'outline'}
                    className="h-auto py-3 flex flex-col gap-1.5"
                    onClick={() => setSelectedRole(option.value as AppRole)}
                  >
                    <option.icon className="h-4 w-4" />
                    <span className="text-xs">{option.label}</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Auth Mode Tabs */}
            <Tabs value={mode} onValueChange={(v) => setMode(v as 'login' | 'register')}>
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>

              <form onSubmit={handleSubmit}>
                <TabsContent value="login" className="space-y-4 mt-0">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="register" className="space-y-4 mt-0 max-h-[400px] overflow-y-auto pr-2">
                  {/* Dynamic name field based on role */}
                  {selectedRole === 'donor' && (
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input
                        id="fullName"
                        placeholder="Enter your full name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                      />
                    </div>
                  )}

                  {selectedRole === 'orphanage' && (
                    <div className="space-y-2">
                      <Label htmlFor="orphanageName">Orphanage Name</Label>
                      <Input
                        id="orphanageName"
                        placeholder="Enter orphanage name"
                        value={orphanageName}
                        onChange={(e) => setOrphanageName(e.target.value)}
                        required
                      />
                    </div>
                  )}

                  {selectedRole === 'ngo' && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="ngoName">NGO Name</Label>
                        <Input
                          id="ngoName"
                          placeholder="Enter NGO name"
                          value={ngoName}
                          onChange={(e) => setNgoName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="registrationNumber">Government Registration Number</Label>
                        <Input
                          id="registrationNumber"
                          placeholder="Enter registration number"
                          value={registrationNumber}
                          onChange={(e) => setRegistrationNumber(e.target.value)}
                          required
                        />
                      </div>
                    </>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="mobile">Mobile Number</Label>
                    <Input
                      id="mobile"
                      type="tel"
                      placeholder="Enter mobile number"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      required
                    />
                  </div>

                  {(selectedRole === 'orphanage' || selectedRole === 'ngo') && (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label htmlFor="city">City</Label>
                          <Input
                            id="city"
                            placeholder="City"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="address">Address</Label>
                          <Input
                            id="address"
                            placeholder="Address"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="certificate">
                          Upload {selectedRole === 'ngo' ? 'NGO Registration' : 'Orphanage'} Certificate (PDF)
                        </Label>
                        <div className="border-2 border-dashed rounded-lg p-4 text-center hover:border-primary/50 transition-colors cursor-pointer">
                          <input
                            id="certificate"
                            type="file"
                            accept=".pdf"
                            className="hidden"
                            onChange={(e) => setCertificate(e.target.files?.[0] || null)}
                          />
                          <label htmlFor="certificate" className="cursor-pointer">
                            <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                            <p className="text-sm text-muted-foreground">
                              {certificate ? certificate.name : 'Click to upload certificate'}
                            </p>
                          </label>
                        </div>
                      </div>
                    </>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="register-email">Email</Label>
                    <Input
                      id="register-email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="register-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Create a password (min 6 chars)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="Confirm your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </TabsContent>

                <Button type="submit" variant="mint" className="w-full mt-6" disabled={submitting}>
                  {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
                </Button>
              </form>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
