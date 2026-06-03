import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { BookOpen, Users, Award, TrendingUp, Star, ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Course } from '@/types/models';

const categories = [
  { name: 'Computer Science', icon: '💻', count: 120 },
  { name: 'Research', icon: '🔬', count: 85 },
  { name: 'Business', icon: '📊', count: 95 },
  { name: 'Physics', icon: '⚛️', count: 60 },
  { name: 'Web Development', icon: '🌐', count: 150 },
  { name: 'Data Science', icon: '📈', count: 110 },
];

const stats = [
  { icon: BookOpen, value: '500+', label: 'Courses' },
  { icon: Users, value: '50K+', label: 'Students' },
  { icon: Award, value: '200+', label: 'Instructors' },
  { icon: TrendingUp, value: '95%', label: 'Completion Rate' },
];

const testimonials = [
  { name: 'Maria Garcia', role: 'PhD Student', text: 'KnowledgeUI transformed my research skills. The courses are rigorous and the publications section is invaluable.', rating: 5 },
  { name: 'James Chen', role: 'Software Engineer', text: 'Best platform for advancing my career. The ML courses are top-notch and very practical.', rating: 5 },
  { name: 'Aisha Patel', role: 'Professor', text: 'As a teacher, the course creation tools are intuitive and powerful. My students love the experience.', rating: 5 },
];

const Home = () => {
  const [featuredCourses, setFeaturedCourses] = useState<Course[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.getCourses()
      .then(courses => setFeaturedCourses(courses.slice(0, 4)))
      .catch(error => console.error('Failed to load courses:', error));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="gradient-hero text-primary-foreground py-20 lg:py-32">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <h1 className="font-display text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Unlock Your Potential with <span className="text-accent">World-Class</span> Education
            </h1>
            <p className="text-lg lg:text-xl text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
              Access expert-led courses, publish research, and join a global community of learners and educators.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" className="gradient-accent text-accent-foreground font-semibold" onClick={() => navigate('/courses')}>
                Explore Courses <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10" onClick={() => navigate('/register')}>
                Start Teaching
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-card border-b border-border">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="text-center">
                <stat.icon className="h-8 w-8 mx-auto mb-2 text-accent" />
                <div className="text-3xl font-display font-bold text-foreground">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-16 lg:py-24">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl lg:text-4xl font-bold mb-3">Featured Courses</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Handpicked courses by top instructors to accelerate your learning.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredCourses.map((course, i) => (
              <motion.div key={course.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <Card className="overflow-hidden hover:shadow-elevated transition-shadow cursor-pointer group" onClick={() => navigate(`/courses/${course.id}`)}>
                  <div className="aspect-video overflow-hidden">
                    <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-medium bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full">{course.category}</span>
                      <span className="text-xs text-muted-foreground capitalize">{course.level}</span>
                    </div>
                    <CardTitle className="font-display text-base mb-2 line-clamp-2">{course.title}</CardTitle>
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{course.shortDescription}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-accent text-accent" />
                        <span className="text-sm font-medium">{course.rating}</span>
                        <span className="text-xs text-muted-foreground">({course.studentsCount})</span>
                      </div>
                      <span className="font-display font-bold text-primary">${course.price}</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button variant="outline" size="lg" asChild><Link to="/courses">View All Courses <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-secondary/50">
        <div className="container">
          <h2 className="font-display text-3xl font-bold text-center mb-12">Browse by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat, i) => (
              <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                <Card className="text-center p-6 hover:shadow-elevated transition-all cursor-pointer hover:-translate-y-1" onClick={() => navigate(`/courses?category=${encodeURIComponent(cat.name)}`)}>
                  <div className="text-3xl mb-2">{cat.icon}</div>
                  <h3 className="font-medium text-sm mb-1">{cat.name}</h3>
                  <p className="text-xs text-muted-foreground">{cat.count} courses</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 lg:py-24">
        <div className="container">
          <h2 className="font-display text-3xl font-bold text-center mb-12">What Our Learners Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <Card className="p-6 h-full">
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <Star key={j} className="h-4 w-4 fill-accent text-accent" />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground mb-4 italic">"{t.text}"</p>
                  <div>
                    <p className="font-medium text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="gradient-primary py-16">
        <div className="container text-center">
          <h2 className="font-display text-3xl font-bold text-primary-foreground mb-4">Ready to Start Learning?</h2>
          <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">Join thousands of learners and start building the future today.</p>
          <Button size="lg" className="gradient-accent text-accent-foreground font-semibold" onClick={() => navigate('/register')}>
            Get Started Free <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>
    </div>
  );
};

export default Home;
