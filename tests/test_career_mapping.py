"""
CAREERMAPINDIA Backend Tests
Tests for career mapping, domain-specific content, and payment flow
Focus: Medical/Healthcare domain-specific career recommendations
"""

import pytest
import requests
import os
import json

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://career-pathfinder-34.preview.emergentagent.com').rstrip('/')

class TestAPIHealth:
    """Basic API health checks"""
    
    def test_api_root(self):
        """Test API root endpoint"""
        response = requests.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert data["message"] == "CAREERMAPINDIA API"
        assert data["version"] == "1.0"
        print("✓ API root endpoint working")

    def test_education_options(self):
        """Test education options endpoint returns medical skills"""
        response = requests.get(f"{BASE_URL}/api/options/education")
        assert response.status_code == 200
        data = response.json()
        
        # Check medical skills are present
        assert "skills_by_domain" in data
        assert "medical" in data["skills_by_domain"]
        medical_skills = data["skills_by_domain"]["medical"]
        assert "Patient Care" in medical_skills
        assert "Clinical Assessment" in medical_skills
        assert "Pharmacology" in medical_skills
        print("✓ Education options include medical skills")


class TestMedicalStudentCareerMapping:
    """Test career mapping for medical students - CRITICAL for domain-specific content"""
    
    def test_mbbs_student_career_submission(self):
        """Test MBBS student gets medical-specific careers"""
        payload = {
            "name": "TEST_Dr Priya Sharma",
            "email": "test_priya@medical.com",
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
        
        # Verify submission success
        assert data["success"] == True
        assert "submission_id" in data
        submission_id = data["submission_id"]
        print(f"✓ MBBS submission created: {submission_id}")
        
        # Verify career results
        career_results = data["career_results"]
        assert "careers" in career_results
        assert len(career_results["careers"]) >= 5
        
        # Check education category is medical
        assert career_results["education_category"] == "mbbs"
        print(f"✓ Education category correctly identified as: {career_results['education_category']}")
        
        # Verify top career is medical-related
        top_career = career_results["careers"][0]["title"]
        medical_careers = ["General Physician", "Healthcare Consultant", "Hospital Administrator", "Clinical Research Associate"]
        assert top_career in medical_careers, f"Top career '{top_career}' should be medical-related"
        print(f"✓ Top career match: {top_career}")
        
        # Verify 30-day checklist is medical-specific
        checklist = career_results["checklist"]
        assert len(checklist) > 0
        
        # Check for medical-specific keywords in checklist
        checklist_text = " ".join([item["action"] for item in checklist])
        medical_keywords = ["medical", "clinical", "licensing", "Medical Council", "hospital", "Practo", "DocPlexus", "NaukriHealth"]
        found_medical_keywords = [kw for kw in medical_keywords if kw.lower() in checklist_text.lower()]
        assert len(found_medical_keywords) >= 3, f"Checklist should contain medical keywords. Found: {found_medical_keywords}"
        print(f"✓ Medical-specific checklist keywords found: {found_medical_keywords}")
        
        # Verify NO generic IT keywords in checklist
        it_keywords = ["LeetCode", "GitHub", "DSA", "coding", "software"]
        found_it_keywords = [kw for kw in it_keywords if kw.lower() in checklist_text.lower()]
        assert len(found_it_keywords) == 0, f"Medical checklist should NOT contain IT keywords. Found: {found_it_keywords}"
        print("✓ No generic IT keywords in medical checklist")
        
        return submission_id

    def test_nursing_student_career_submission(self):
        """Test Nursing student gets nursing-specific careers"""
        payload = {
            "name": "TEST_Nurse Anjali",
            "email": "test_anjali@nursing.com",
            "phone": "9876543211",
            "age": 22,
            "highest_education": "MBBS / Medical",
            "stream_branch": "Nursing (BSc/GNM)",
            "college_name": "CMC Vellore",
            "college_location": "Vellore",
            "current_year": "Final Year",
            "passing_year": "2025",
            "subjects_studied": ["Nursing Fundamentals", "Medical Surgical Nursing", "Community Health"],
            "skills": ["Patient Care", "First Aid & BLS", "Injection Administration", "Wound Dressing"],
            "interests": ["Healthcare & Medicine", "Social Work & NGO"],
            "location_tier": "Tier 2",
            "time_available": "Full-time",
            "financial_pressure": "High",
            "career_goal": "job"
        }
        
        response = requests.post(f"{BASE_URL}/api/career/submit", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        submission_id = data["submission_id"]
        print(f"✓ Nursing submission created: {submission_id}")
        
        # Verify education category
        career_results = data["career_results"]
        assert career_results["education_category"] == "nursing"
        print(f"✓ Education category: {career_results['education_category']}")
        
        # Verify nursing-related careers
        career_titles = [c["title"] for c in career_results["careers"]]
        nursing_careers = ["Staff Nurse", "Hospital Administrator", "Healthcare Consultant"]
        found_nursing = [c for c in nursing_careers if c in career_titles]
        assert len(found_nursing) >= 1, f"Should have nursing careers. Found: {career_titles}"
        print(f"✓ Nursing careers found: {found_nursing}")
        
        return submission_id

    def test_pharmacy_student_career_submission(self):
        """Test Pharmacy student gets pharmacy-specific careers"""
        payload = {
            "name": "TEST_Pharmacist Rahul",
            "email": "test_rahul@pharmacy.com",
            "phone": "9876543212",
            "age": 23,
            "highest_education": "MBBS / Medical",
            "stream_branch": "Pharmacy (BPharm/DPharm)",
            "college_name": "Manipal College of Pharmacy",
            "college_location": "Manipal",
            "current_year": "Final Year",
            "passing_year": "2025",
            "subjects_studied": ["Pharmacology", "Pharmaceutical Chemistry", "Pharmacognosy"],
            "skills": ["Pharmacology", "Patient Counseling", "Medical Documentation"],
            "interests": ["Healthcare & Medicine", "Research & Development"],
            "location_tier": "Tier 2",
            "time_available": "Full-time",
            "financial_pressure": "Medium",
            "career_goal": "job"
        }
        
        response = requests.post(f"{BASE_URL}/api/career/submit", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        submission_id = data["submission_id"]
        print(f"✓ Pharmacy submission created: {submission_id}")
        
        # Verify education category
        career_results = data["career_results"]
        assert career_results["education_category"] == "pharmacy"
        print(f"✓ Education category: {career_results['education_category']}")
        
        # Verify pharmacy-related careers
        career_titles = [c["title"] for c in career_results["careers"]]
        pharmacy_careers = ["Clinical Pharmacist", "Medical Representative", "Clinical Research Associate", "Healthcare Consultant"]
        found_pharmacy = [c for c in pharmacy_careers if c in career_titles]
        assert len(found_pharmacy) >= 1, f"Should have pharmacy careers. Found: {career_titles}"
        print(f"✓ Pharmacy careers found: {found_pharmacy}")
        
        return submission_id


class TestPaymentFlow:
    """Test payment flow with mock payment"""
    
    def test_complete_medical_student_flow(self):
        """Test complete flow: Submit → Payment → Results for medical student"""
        # Step 1: Submit career form
        payload = {
            "name": "TEST_Dr Complete Flow",
            "email": "test_complete@medical.com",
            "phone": "9876543213",
            "age": 25,
            "highest_education": "MBBS / Medical",
            "stream_branch": "MBBS",
            "college_name": "JIPMER Puducherry",
            "college_location": "Puducherry",
            "current_year": "Completed",
            "passing_year": "2024",
            "subjects_studied": ["Medicine", "Surgery", "Pediatrics", "OBG"],
            "skills": ["Patient Care", "Clinical Assessment", "Emergency Care", "Medical Documentation"],
            "interests": ["Healthcare & Medicine"],
            "location_tier": "Tier 1",
            "time_available": "Full-time",
            "financial_pressure": "Low",
            "career_goal": "job"
        }
        
        response = requests.post(f"{BASE_URL}/api/career/submit", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data["success"] == True
        submission_id = data["submission_id"]
        print(f"✓ Step 1: Submission created: {submission_id}")
        
        # Step 2: Verify submission can be retrieved
        response = requests.get(f"{BASE_URL}/api/career/submission/{submission_id}")
        assert response.status_code == 200
        submission = response.json()
        assert submission["payment_status"] == "pending"
        print("✓ Step 2: Submission retrieved, payment pending")
        
        # Step 3: Create payment order
        response = requests.post(f"{BASE_URL}/api/payment/create-order", json={
            "submission_id": submission_id,
            "amount": 19900
        })
        assert response.status_code == 200
        order_data = response.json()
        assert order_data["success"] == True
        assert "order_id" in order_data
        print(f"✓ Step 3: Payment order created: {order_data['order_id']}")
        
        # Step 4: Mock payment success
        response = requests.post(f"{BASE_URL}/api/payment/mock-success?submission_id={submission_id}")
        assert response.status_code == 200
        mock_result = response.json()
        assert mock_result["success"] == True
        print("✓ Step 4: Mock payment completed")
        
        # Step 5: Verify payment status updated
        response = requests.get(f"{BASE_URL}/api/career/submission/{submission_id}")
        assert response.status_code == 200
        submission = response.json()
        assert submission["payment_status"] == "completed"
        print("✓ Step 5: Payment status verified as completed")
        
        # Step 6: Verify career results contain medical-specific content
        career_results = submission["career_results"]
        assert career_results["education_category"] == "mbbs"
        
        # Verify checklist is medical-specific
        checklist_text = " ".join([item["action"] for item in career_results["checklist"]])
        assert "medical" in checklist_text.lower() or "clinical" in checklist_text.lower() or "hospital" in checklist_text.lower()
        print("✓ Step 6: Career results contain medical-specific content")
        
        # Verify resume data
        resume_data = submission["resume_data"]
        assert resume_data["personal"]["name"] == "TEST_Dr Complete Flow"
        assert "General Physician" in resume_data["target_roles"] or any("medical" in role.lower() or "physician" in role.lower() or "healthcare" in role.lower() for role in resume_data["target_roles"])
        print("✓ Step 7: Resume data verified")
        
        return submission_id


class TestEngineeringStudentCareerMapping:
    """Test career mapping for engineering students - for comparison"""
    
    def test_cse_student_career_submission(self):
        """Test CSE student gets tech-specific careers"""
        payload = {
            "name": "TEST_Engineer Amit",
            "email": "test_amit@tech.com",
            "phone": "9876543214",
            "age": 22,
            "highest_education": "BTech / BE",
            "stream_branch": "Computer Science (CSE)",
            "college_name": "IIT Delhi",
            "college_location": "New Delhi",
            "current_year": "Final Year",
            "passing_year": "2025",
            "subjects_studied": ["Data Structures", "Algorithms", "DBMS", "OS"],
            "skills": ["Python", "Java", "SQL", "Machine Learning"],
            "interests": ["Technology & Software", "Research & Development"],
            "location_tier": "Tier 1",
            "time_available": "Full-time",
            "financial_pressure": "Low",
            "career_goal": "job"
        }
        
        response = requests.post(f"{BASE_URL}/api/career/submit", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        submission_id = data["submission_id"]
        print(f"✓ CSE submission created: {submission_id}")
        
        # Verify education category
        career_results = data["career_results"]
        assert career_results["education_category"] == "btech_cse"
        print(f"✓ Education category: {career_results['education_category']}")
        
        # Verify tech-related careers
        career_titles = [c["title"] for c in career_results["careers"]]
        tech_careers = ["Software Developer", "Data Analyst", "ML Engineer", "Full Stack Developer", "Backend Developer"]
        found_tech = [c for c in tech_careers if c in career_titles]
        assert len(found_tech) >= 2, f"Should have tech careers. Found: {career_titles}"
        print(f"✓ Tech careers found: {found_tech}")
        
        # Verify 30-day checklist is tech-specific
        checklist_text = " ".join([item["action"] for item in career_results["checklist"]])
        tech_keywords = ["LeetCode", "GitHub", "DSA", "LinkedIn", "tech"]
        found_tech_keywords = [kw for kw in tech_keywords if kw.lower() in checklist_text.lower()]
        assert len(found_tech_keywords) >= 2, f"Tech checklist should contain tech keywords. Found: {found_tech_keywords}"
        print(f"✓ Tech-specific checklist keywords found: {found_tech_keywords}")
        
        return submission_id


class TestCommerceStudentCareerMapping:
    """Test career mapping for commerce students"""
    
    def test_commerce_student_career_submission(self):
        """Test Commerce student gets finance-specific careers"""
        payload = {
            "name": "TEST_CA Aspirant Neha",
            "email": "test_neha@commerce.com",
            "phone": "9876543215",
            "age": 21,
            "highest_education": "BBA / BCom",
            "stream_branch": "Accounting",
            "college_name": "SRCC Delhi",
            "college_location": "New Delhi",
            "current_year": "Final Year",
            "passing_year": "2025",
            "subjects_studied": ["Accounting", "Economics", "Business Law", "Taxation"],
            "skills": ["Accounting", "Tally/ERP", "GST Filing", "Excel Advanced"],
            "interests": ["Finance & Banking", "Business & Entrepreneurship"],
            "location_tier": "Tier 1",
            "time_available": "Full-time",
            "financial_pressure": "Medium",
            "career_goal": "job"
        }
        
        response = requests.post(f"{BASE_URL}/api/career/submit", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        submission_id = data["submission_id"]
        print(f"✓ Commerce submission created: {submission_id}")
        
        # Verify education category
        career_results = data["career_results"]
        assert career_results["education_category"] in ["commerce", "bba"]
        print(f"✓ Education category: {career_results['education_category']}")
        
        # Verify commerce-related careers
        career_titles = [c["title"] for c in career_results["careers"]]
        commerce_careers = ["Accountant", "Financial Analyst", "Bank PO", "Business Analyst", "Investment Banker"]
        found_commerce = [c for c in commerce_careers if c in career_titles]
        assert len(found_commerce) >= 2, f"Should have commerce careers. Found: {career_titles}"
        print(f"✓ Commerce careers found: {found_commerce}")
        
        # Verify 30-day checklist is commerce-specific
        checklist_text = " ".join([item["action"] for item in career_results["checklist"]])
        commerce_keywords = ["CA", "Tally", "banking", "finance", "accounting", "Big 4"]
        found_commerce_keywords = [kw for kw in commerce_keywords if kw.lower() in checklist_text.lower()]
        assert len(found_commerce_keywords) >= 2, f"Commerce checklist should contain commerce keywords. Found: {found_commerce_keywords}"
        print(f"✓ Commerce-specific checklist keywords found: {found_commerce_keywords}")
        
        return submission_id


class TestEdgeCases:
    """Test edge cases and error handling"""
    
    def test_invalid_submission_id(self):
        """Test fetching non-existent submission"""
        response = requests.get(f"{BASE_URL}/api/career/submission/invalid-id-12345")
        assert response.status_code == 404
        print("✓ Invalid submission ID returns 404")
    
    def test_mock_payment_for_invalid_submission(self):
        """Test mock payment for non-existent submission"""
        response = requests.post(f"{BASE_URL}/api/payment/mock-success?submission_id=invalid-id-12345")
        # Should still return 200 as it's a mock endpoint
        assert response.status_code == 200
        print("✓ Mock payment endpoint handles invalid submission gracefully")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
