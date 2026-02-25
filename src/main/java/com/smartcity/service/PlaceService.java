package com.smartcity.service;

import com.smartcity.entity.Place;
import com.smartcity.repository.PlaceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PlaceService {

    @Autowired
    private PlaceRepository repo;

    public List<Place> getAll() {
        return repo.findAll();
    }

    public void save(Place place) {
        repo.save(place);
    }
}