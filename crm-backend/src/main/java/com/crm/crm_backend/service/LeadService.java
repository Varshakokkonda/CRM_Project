package com.crm.crm_backend.service;

import com.crm.crm_backend.entity.Lead;
import com.crm.crm_backend.repository.LeadRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class LeadService {

    @Autowired
    private LeadRepository leadRepository;

    public List<Lead> getAllLeads() {
        return leadRepository.findAll();
    }

    public Lead addLead(Lead lead) {
        return leadRepository.save(normalizeLead(lead, Optional.empty()));
    }

    public Lead updateLead(Long id, Lead lead) {
        // Changed: preserve existing values when an edit request sends blanks, and keep leads normalized.
        Lead existingLead = leadRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Lead not found: " + id));

        Lead normalizedLead = normalizeLead(lead, Optional.of(existingLead));
        normalizedLead.setId(id);

        return leadRepository.save(normalizedLead);
    }

    public List<Lead> getByStatus(String status) {
        return leadRepository.findByStatus(status);
    }

    public void deleteLead(Long id) {
        leadRepository.deleteById(id);
    }

    private Lead normalizeLead(Lead incomingLead, Optional<Lead> existingLead) {
        Lead normalizedLead = new Lead();

        normalizedLead.setLeadName(normalizeText(
                incomingLead.getLeadName(),
                existingLead.map(Lead::getLeadName).orElse(null),
                "New Lead"
        ));
        normalizedLead.setSource(normalizeText(
                incomingLead.getSource(),
                existingLead.map(Lead::getSource).orElse(null),
                "Referral"
        ));
        normalizedLead.setStatus(normalizeStatus(
                incomingLead.getStatus(),
                existingLead.map(Lead::getStatus).orElse(null)
        ));
        normalizedLead.setAssignedTo(normalizeText(
                incomingLead.getAssignedTo(),
                existingLead.map(Lead::getAssignedTo).orElse(null),
                "Sales Team"
        ));

        return normalizedLead;
    }

    private String normalizeText(String incomingValue, String existingValue, String fallbackValue) {
        if (incomingValue != null && !incomingValue.trim().isEmpty()) {
            return incomingValue.trim();
        }

        if (existingValue != null && !existingValue.trim().isEmpty()) {
            return existingValue.trim();
        }

        return fallbackValue;
    }

    private String normalizeStatus(String incomingStatus, String existingStatus) {
        String candidateStatus = normalizeText(incomingStatus, existingStatus, "NEW").toUpperCase();

        return switch (candidateStatus) {
            case "NEW", "CONTACTED", "CONVERTED", "LOST" -> candidateStatus;
            default -> "NEW";
        };
    }
}
