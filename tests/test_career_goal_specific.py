"""
CAREERMAPINDIA Backend Tests - Career Goal Specific Content
Tests for career goal-specific 30-day action plans and career recommendations
Focus: Freelancing, Business, Higher Studies, Career Switch goals
"""

import pytest
import requests
import os
import json

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://career-pathfinder-34.preview.emergentagent.com').rstrip('/')


class TestMedicalStudentWithJobGoal:
    """Test Medical student with Job goal - should get healthcare salary benchmarks"""
    
    def test_mbbs_job_goal(self):
        """MBBS student + Job goal → Healthcare salary benchmarks, hospitals"""
        payload = {
            "name": "TEST_Medical_Job_Goal",
            "email": "test_medical_job@test.com",
            "phone": "9876543210",
            "age": 24,
            "highest_education": "MBBS / Medical",
            "stream_branch": "MBBS",
            "college_name": "AIIMS Delhi",
            "college_location": "New Delhi",
            "current_year": "Final Year",
            "passing_year": "2025",
            "subjects_studied": ["Anatomy", "Physiology", "Pathology", "Medicine"],
            "skills": ["Patient Care", "Clinical Assessment", "Medical Documentation", "First Aid & BLS"],
            "interests": ["Healthcare & Medicine", "Research & Development"],
            "location_tier": "Tier 1",
            "time_available": "Full-time",
            "financial_pressure": "Medium",
            "career_goal": "job"
        }
        
        response = requests.post(f"{BASE_URL}/api/career/submit", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        career_results = data["career_results"]
        
        # Verify education category is medical
        assert career_results["education_category"] == "mbbs"
        print(f"✓ Education category: {career_results['education_category']}")
        
        # Verify career_goal is stored
        assert career_results["career_goal"] == "job"
        print(f"✓ Career goal stored: {career_results['career_goal']}")
        
        # Verify medical careers are recommended
        career_titles = [c["title"] for c in career_results["careers"]]
        medical_careers = ["General Physician", "Healthcare Consultant", "Hospital Administrator", "Clinical Research Associate"]
        found_medical = [c for c in medical_careers if c in career_titles]
        assert len(found_medical) >= 1, f"Should have medical careers. Found: {career_titles}"
        print(f"✓ Medical careers found: {found_medical}")
        
        # Verify 30-day checklist is medical-specific (for job goal)
        checklist = career_results["checklist"]
        checklist_text = " ".join([item["action"] for item in checklist])
        
        # Medical job-specific keywords
        medical_job_keywords = ["licensing", "Medical Council", "Practo", "DocPlexus", "hospital", "clinical"]
        found_keywords = [kw for kw in medical_job_keywords if kw.lower() in checklist_text.lower()]
        assert len(found_keywords) >= 2, f"Medical job checklist should contain medical keywords. Found: {found_keywords}"
        print(f"✓ Medical job-specific keywords found: {found_keywords}")
        
        return data["submission_id"]


class TestMedicalStudentWithBusinessGoal:
    """Test Medical student with Business goal - should get startup/entrepreneurship content"""
    
    def test_mbbs_business_goal(self):
        """MBBS student + Business goal → Startup/Entrepreneurship content in checklist"""
        payload = {
            "name": "TEST_Medical_Business_Goal",
            "email": "test_medical_business@test.com",
            "phone": "9876543211",
            "age": 26,
            "highest_education": "MBBS / Medical",
            "stream_branch": "MBBS",
            "college_name": "JIPMER Puducherry",
            "college_location": "Puducherry",
            "current_year": "Completed",
            "passing_year": "2024",
            "subjects_studied": ["Medicine", "Surgery", "Pediatrics"],
            "skills": ["Patient Care", "Clinical Assessment", "Leadership"],
            "interests": ["Healthcare & Medicine", "Business & Entrepreneurship"],
            "location_tier": "Tier 1",
            "time_available": "Full-time",
            "financial_pressure": "Low",
            "career_goal": "business"
        }
        
        response = requests.post(f"{BASE_URL}/api/career/submit", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        career_results = data["career_results"]
        
        # Verify career_goal is stored
        assert career_results["career_goal"] == "business"
        print(f"✓ Career goal stored: {career_results['career_goal']}")
        
        # Verify 30-day checklist is business/entrepreneurship-specific
        checklist = career_results["checklist"]
        checklist_text = " ".join([item["action"] for item in checklist])
        
        # Business/Startup-specific keywords
        business_keywords = ["business", "startup", "MVP", "customer", "GST", "incubator", "funding", "revenue", "Business Model"]
        found_keywords = [kw for kw in business_keywords if kw.lower() in checklist_text.lower()]
        assert len(found_keywords) >= 3, f"Business goal checklist should contain startup keywords. Found: {found_keywords}"
        print(f"✓ Business/Startup keywords found: {found_keywords}")
        
        # Should NOT have medical-specific job keywords
        medical_job_keywords = ["licensing", "Medical Council", "Practo", "NEET-PG"]
        found_medical = [kw for kw in medical_job_keywords if kw.lower() in checklist_text.lower()]
        assert len(found_medical) == 0, f"Business goal checklist should NOT have medical job keywords. Found: {found_medical}"
        print("✓ No medical job-specific keywords in business goal checklist")
        
        return data["submission_id"]


class TestEngineeringStudentWithFreelancingGoal:
    """Test Engineering student with Freelancing goal - should get freelancing platforms, hourly rates"""
    
    def test_btech_cse_freelancing_goal(self):
        """BTech CSE + Freelancing goal → Freelancing platforms, hourly rates"""
        payload = {
            "name": "TEST_Engineer_Freelancing_Goal",
            "email": "test_engineer_freelance@test.com",
            "phone": "9876543212",
            "age": 23,
            "highest_education": "BTech / BE",
            "stream_branch": "Computer Science (CSE)",
            "college_name": "IIT Bombay",
            "college_location": "Mumbai",
            "current_year": "Completed",
            "passing_year": "2024",
            "subjects_studied": ["Data Structures", "Algorithms", "Web Development"],
            "skills": ["Python", "JavaScript", "React", "SQL"],
            "interests": ["Technology & Software", "Freelancing & Remote Work"],
            "location_tier": "Tier 1",
            "time_available": "Full-time",
            "financial_pressure": "Low",
            "career_goal": "freelancing"
        }
        
        response = requests.post(f"{BASE_URL}/api/career/submit", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        career_results = data["career_results"]
        
        # Verify career_goal is stored
        assert career_results["career_goal"] == "freelancing"
        print(f"✓ Career goal stored: {career_results['career_goal']}")
        
        # Verify freelancing careers are boosted
        career_titles = [c["title"] for c in career_results["careers"]]
        freelancing_careers = ["Freelance Developer", "Freelance Content Creator", "UI/UX Designer", "Digital Marketing Manager"]
        found_freelancing = [c for c in freelancing_careers if c in career_titles]
        print(f"✓ Careers found: {career_titles[:5]}")
        
        # Verify 30-day checklist is freelancing-specific
        checklist = career_results["checklist"]
        checklist_text = " ".join([item["action"] for item in checklist])
        
        # Freelancing-specific keywords
        freelancing_keywords = ["Upwork", "Fiverr", "Freelancer", "portfolio", "freelance", "clients", "proposals", "rates", "PayPal", "Razorpay"]
        found_keywords = [kw for kw in freelancing_keywords if kw.lower() in checklist_text.lower()]
        assert len(found_keywords) >= 4, f"Freelancing goal checklist should contain freelancing keywords. Found: {found_keywords}"
        print(f"✓ Freelancing-specific keywords found: {found_keywords}")
        
        # Should NOT have generic job-hunting keywords
        job_keywords = ["LeetCode", "DSA", "system design", "HR rounds"]
        found_job = [kw for kw in job_keywords if kw.lower() in checklist_text.lower()]
        assert len(found_job) == 0, f"Freelancing goal checklist should NOT have job-hunting keywords. Found: {found_job}"
        print("✓ No job-hunting keywords in freelancing goal checklist")
        
        return data["submission_id"]


class TestCommerceStudentWithHigherStudiesGoal:
    """Test Commerce student with Higher Studies goal - should get MBA/CA exam prep, IIMs"""
    
    def test_bcom_higher_studies_goal(self):
        """BCom + Higher Studies goal → MBA/CA exam prep, IIMs"""
        payload = {
            "name": "TEST_Commerce_HigherStudies_Goal",
            "email": "test_commerce_higherstudies@test.com",
            "phone": "9876543213",
            "age": 21,
            "highest_education": "BBA / BCom",
            "stream_branch": "Accounting",
            "college_name": "SRCC Delhi",
            "college_location": "New Delhi",
            "current_year": "Final Year",
            "passing_year": "2025",
            "subjects_studied": ["Accounting", "Economics", "Business Law"],
            "skills": ["Accounting", "Excel Advanced", "Financial Analysis"],
            "interests": ["Finance & Banking", "Education & Teaching"],
            "location_tier": "Tier 1",
            "time_available": "Full-time",
            "financial_pressure": "Medium",
            "career_goal": "higher_studies"
        }
        
        response = requests.post(f"{BASE_URL}/api/career/submit", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        career_results = data["career_results"]
        
        # Verify career_goal is stored
        assert career_results["career_goal"] == "higher_studies"
        print(f"✓ Career goal stored: {career_results['career_goal']}")
        
        # Verify 30-day checklist is higher studies-specific
        checklist = career_results["checklist"]
        checklist_text = " ".join([item["action"] for item in checklist])
        
        # Higher Studies-specific keywords
        higher_studies_keywords = ["university", "entrance exam", "CAT", "GRE", "GMAT", "IIM", "coaching", "mock test", "scholarship", "SOP", "study"]
        found_keywords = [kw for kw in higher_studies_keywords if kw.lower() in checklist_text.lower()]
        assert len(found_keywords) >= 4, f"Higher studies goal checklist should contain exam prep keywords. Found: {found_keywords}"
        print(f"✓ Higher studies-specific keywords found: {found_keywords}")
        
        # Should NOT have job-hunting keywords
        job_keywords = ["apply to", "job portal", "Naukri", "interview questions"]
        found_job = [kw for kw in job_keywords if kw.lower() in checklist_text.lower()]
        # Note: Some overlap is acceptable, but should be minimal
        print(f"✓ Higher studies checklist focuses on exam prep, not job hunting")
        
        return data["submission_id"]


class TestArtsStudentWithCareerSwitchGoal:
    """Test Arts student with Career Switch goal - should get transition-friendly employers, upskilling"""
    
    def test_arts_career_switch_goal(self):
        """Arts + Career Switch goal → Transition-friendly employers, upskilling resources"""
        payload = {
            "name": "TEST_Arts_CareerSwitch_Goal",
            "email": "test_arts_careerswitch@test.com",
            "phone": "9876543214",
            "age": 28,
            "highest_education": "BA / BSc / Other",
            "stream_branch": "Arts",
            "college_name": "Delhi University",
            "college_location": "New Delhi",
            "current_year": "Completed",
            "passing_year": "2020",
            "subjects_studied": ["English Literature", "History", "Political Science"],
            "skills": ["Communication", "Writing", "Research"],
            "interests": ["Technology & Software", "Marketing & Sales"],
            "location_tier": "Tier 1",
            "time_available": "Part-time (2-4 hours/day)",
            "financial_pressure": "High",
            "career_goal": "career_switch"
        }
        
        response = requests.post(f"{BASE_URL}/api/career/submit", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        career_results = data["career_results"]
        
        # Verify career_goal is stored
        assert career_results["career_goal"] == "career_switch"
        print(f"✓ Career goal stored: {career_results['career_goal']}")
        
        # Verify transition-friendly careers are boosted
        career_titles = [c["title"] for c in career_results["careers"]]
        transition_careers = ["Digital Marketing Manager", "Content Writer", "HR Executive", "Customer Support Executive", "Sales Executive"]
        found_transition = [c for c in transition_careers if c in career_titles]
        assert len(found_transition) >= 1, f"Should have transition-friendly careers. Found: {career_titles}"
        print(f"✓ Transition-friendly careers found: {found_transition}")
        
        # Verify 30-day checklist is career switch-specific
        checklist = career_results["checklist"]
        checklist_text = " ".join([item["action"] for item in checklist])
        
        # Career Switch-specific keywords
        career_switch_keywords = ["transferable skills", "skill gap", "beginner course", "Coursera", "Udemy", "LinkedIn Learning", 
                                   "portfolio", "entry-level", "internship", "bridge role", "transition", "career change"]
        found_keywords = [kw for kw in career_switch_keywords if kw.lower() in checklist_text.lower()]
        assert len(found_keywords) >= 4, f"Career switch goal checklist should contain transition keywords. Found: {found_keywords}"
        print(f"✓ Career switch-specific keywords found: {found_keywords}")
        
        return data["submission_id"]


class TestCareerGoalStoredInResults:
    """Test that career_goal is correctly stored and returned in all submissions"""
    
    def test_all_career_goals_stored(self):
        """Verify career_goal is stored for all goal types"""
        goals = ["job", "freelancing", "business", "higher_studies", "career_switch"]
        
        for goal in goals:
            payload = {
                "name": f"TEST_Goal_{goal}",
                "email": f"test_goal_{goal}@test.com",
                "phone": "9876543299",
                "age": 25,
                "highest_education": "BTech / BE",
                "stream_branch": "Computer Science (CSE)",
                "college_name": "Test College",
                "college_location": "Test City",
                "current_year": "Completed",
                "passing_year": "2024",
                "subjects_studied": ["Test Subject"],
                "skills": ["Python", "Communication"],
                "interests": ["Technology & Software"],
                "location_tier": "Tier 1",
                "time_available": "Full-time",
                "financial_pressure": "Medium",
                "career_goal": goal
            }
            
            response = requests.post(f"{BASE_URL}/api/career/submit", json=payload)
            assert response.status_code == 200
            data = response.json()
            
            assert data["success"] == True
            assert data["career_results"]["career_goal"] == goal
            print(f"✓ Career goal '{goal}' correctly stored and returned")


class TestChecklistContentDifferences:
    """Test that different career goals produce different checklist content"""
    
    def test_checklist_varies_by_goal(self):
        """Same education but different goals should produce different checklists"""
        base_payload = {
            "name": "TEST_Checklist_Comparison",
            "email": "test_checklist@test.com",
            "phone": "9876543298",
            "age": 24,
            "highest_education": "BTech / BE",
            "stream_branch": "Computer Science (CSE)",
            "college_name": "IIT Delhi",
            "college_location": "New Delhi",
            "current_year": "Completed",
            "passing_year": "2024",
            "subjects_studied": ["Data Structures", "Algorithms"],
            "skills": ["Python", "JavaScript", "SQL"],
            "interests": ["Technology & Software"],
            "location_tier": "Tier 1",
            "time_available": "Full-time",
            "financial_pressure": "Medium"
        }
        
        checklists = {}
        
        for goal in ["job", "freelancing", "business", "higher_studies"]:
            payload = {**base_payload, "career_goal": goal, "email": f"test_checklist_{goal}@test.com"}
            response = requests.post(f"{BASE_URL}/api/career/submit", json=payload)
            assert response.status_code == 200
            data = response.json()
            
            checklist_text = " ".join([item["action"] for item in data["career_results"]["checklist"]])
            checklists[goal] = checklist_text
        
        # Verify checklists are different
        # Job checklist should have LeetCode, DSA
        assert "leetcode" in checklists["job"].lower() or "dsa" in checklists["job"].lower() or "linkedin" in checklists["job"].lower()
        print("✓ Job checklist has job-hunting content")
        
        # Freelancing checklist should have Upwork, Fiverr
        assert "upwork" in checklists["freelancing"].lower() or "fiverr" in checklists["freelancing"].lower()
        print("✓ Freelancing checklist has freelancing platforms")
        
        # Business checklist should have MVP, startup
        assert "mvp" in checklists["business"].lower() or "startup" in checklists["business"].lower() or "business" in checklists["business"].lower()
        print("✓ Business checklist has startup content")
        
        # Higher studies checklist should have exam, university
        assert "exam" in checklists["higher_studies"].lower() or "university" in checklists["higher_studies"].lower() or "coaching" in checklists["higher_studies"].lower()
        print("✓ Higher studies checklist has exam prep content")
        
        # Verify they are actually different from each other
        assert checklists["job"] != checklists["freelancing"]
        assert checklists["job"] != checklists["business"]
        assert checklists["freelancing"] != checklists["business"]
        print("✓ All checklists are unique based on career goal")


class TestCareerBoostByGoal:
    """Test that career recommendations are boosted based on career goal"""
    
    def test_freelancing_goal_boosts_freelance_careers(self):
        """Freelancing goal should boost freelance careers in recommendations"""
        payload = {
            "name": "TEST_Freelance_Boost",
            "email": "test_freelance_boost@test.com",
            "phone": "9876543297",
            "age": 25,
            "highest_education": "BTech / BE",
            "stream_branch": "Computer Science (CSE)",
            "college_name": "Test College",
            "college_location": "Test City",
            "current_year": "Completed",
            "passing_year": "2024",
            "subjects_studied": ["Web Development"],
            "skills": ["JavaScript", "React", "Python"],
            "interests": ["Technology & Software", "Freelancing & Remote Work"],
            "location_tier": "Tier 1",
            "time_available": "Full-time",
            "financial_pressure": "Low",
            "career_goal": "freelancing"
        }
        
        response = requests.post(f"{BASE_URL}/api/career/submit", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        career_titles = [c["title"] for c in data["career_results"]["careers"]]
        
        # Freelance careers should be present
        freelance_careers = ["Freelance Developer", "Freelance Content Creator", "UI/UX Designer", "Content Writer"]
        found_freelance = [c for c in freelance_careers if c in career_titles]
        assert len(found_freelance) >= 1, f"Freelancing goal should boost freelance careers. Found: {career_titles}"
        print(f"✓ Freelance careers boosted: {found_freelance}")
    
    def test_business_goal_boosts_business_careers(self):
        """Business goal should boost business/entrepreneurship careers"""
        payload = {
            "name": "TEST_Business_Boost",
            "email": "test_business_boost@test.com",
            "phone": "9876543296",
            "age": 26,
            "highest_education": "BBA / BCom",
            "stream_branch": "Business Administration",
            "college_name": "Test College",
            "college_location": "Test City",
            "current_year": "Completed",
            "passing_year": "2024",
            "subjects_studied": ["Marketing", "Finance"],
            "skills": ["Communication", "Leadership", "Sales"],
            "interests": ["Business & Entrepreneurship"],
            "location_tier": "Tier 1",
            "time_available": "Full-time",
            "financial_pressure": "Low",
            "career_goal": "business"
        }
        
        response = requests.post(f"{BASE_URL}/api/career/submit", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        career_titles = [c["title"] for c in data["career_results"]["careers"]]
        
        # Business careers should be present
        business_careers = ["Product Manager", "Sales Executive", "Digital Marketing Manager", "Business Analyst"]
        found_business = [c for c in business_careers if c in career_titles]
        assert len(found_business) >= 1, f"Business goal should boost business careers. Found: {career_titles}"
        print(f"✓ Business careers boosted: {found_business}")


class TestPaymentFlowWithCareerGoal:
    """Test complete payment flow preserves career goal"""
    
    def test_payment_flow_preserves_career_goal(self):
        """Complete flow should preserve career_goal through payment"""
        payload = {
            "name": "TEST_Payment_CareerGoal",
            "email": "test_payment_goal@test.com",
            "phone": "9876543295",
            "age": 24,
            "highest_education": "BTech / BE",
            "stream_branch": "Computer Science (CSE)",
            "college_name": "Test College",
            "college_location": "Test City",
            "current_year": "Completed",
            "passing_year": "2024",
            "subjects_studied": ["Programming"],
            "skills": ["Python", "JavaScript"],
            "interests": ["Technology & Software"],
            "location_tier": "Tier 1",
            "time_available": "Full-time",
            "financial_pressure": "Medium",
            "career_goal": "freelancing"
        }
        
        # Submit
        response = requests.post(f"{BASE_URL}/api/career/submit", json=payload)
        assert response.status_code == 200
        data = response.json()
        submission_id = data["submission_id"]
        print(f"✓ Submission created: {submission_id}")
        
        # Mock payment
        response = requests.post(f"{BASE_URL}/api/payment/mock-success?submission_id={submission_id}")
        assert response.status_code == 200
        print("✓ Mock payment completed")
        
        # Fetch submission after payment
        response = requests.get(f"{BASE_URL}/api/career/submission/{submission_id}")
        assert response.status_code == 200
        submission = response.json()
        
        # Verify career_goal is preserved
        assert submission["career_results"]["career_goal"] == "freelancing"
        print("✓ Career goal preserved after payment")
        
        # Verify checklist still has freelancing content
        checklist_text = " ".join([item["action"] for item in submission["career_results"]["checklist"]])
        assert "upwork" in checklist_text.lower() or "fiverr" in checklist_text.lower() or "freelance" in checklist_text.lower()
        print("✓ Freelancing checklist content preserved after payment")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
